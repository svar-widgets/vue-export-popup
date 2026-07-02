import type {
	ExcelColumn,
	ExportColumn,
	ExportRequest,
	ExportState,
	ExtraTab,
	PaperConfig,
	RichTab,
	SizeOption,
	SizeSpec,
	TabAccessor,
	TabSpec,
} from "./components/types.js";

export const FORMAT_LABEL: Record<string, string> = {
	pdf: "PDF",
	png: "PNG",
	xlsx: "Excel",
};

// A TabSpec is a built-in id string, or an extra-tab object.
export function isExtra(t: TabSpec): t is ExtraTab {
	return typeof t !== "string";
}

// A rich extra tab carries a `component`; a shallow one does not.
export function isRich(t: ExtraTab): t is RichTab<any> {
	return "component" in t && !!t.component;
}

// Normalize the accessor (string shorthand or get/set pair) into get/set.
// A string `name` reads/writes the working value verbatim under that key.
export function resolveAccessor(accessor: TabAccessor<any>): {
	get: (config: Partial<ExportRequest>) => unknown;
	set: (config: ExportRequest, value: unknown) => void;
} {
	if (typeof accessor === "string") {
		const name = accessor;
		return {
			get: config => (config as Record<string, unknown>)[name],
			set: (config, value) => {
				(config as Record<string, unknown>)[name] = value;
			},
		};
	}
	return accessor;
}

// width/height are in millimetres, portrait orientation.
export const SIZE_OPTIONS: SizeOption[] = [
	{ id: "auto", label: "Auto" },
	{ id: "a4", label: "A4", width: 210, height: 297 },
	{ id: "a3", label: "A3", width: 297, height: 420 },
	{ id: "a2", label: "A2", width: 420, height: 594 },
	{ id: "a1", label: "A1", width: 594, height: 841 },
	{ id: "a0", label: "A0", width: 841, height: 1189 },
	{ id: "letter", label: "Letter", width: 216, height: 279 },
	{ id: "legal", label: "Legal", width: 216, height: 356 },
	{ id: "custom", label: "Custom" },
];

export const APPEARANCE_OPTIONS = [
	{ id: "light", label: "Light theme" },
	{ id: "dark", label: "Dark theme" },
	{ id: "print", label: "Print friendly" },
	{ id: "bw", label: "Black & white" },
];

export const ORIENTATION_OPTIONS = [
	{ id: "portrait", label: "Portrait" },
	{ id: "landscape", label: "Landscape" },
];

export const DEFAULT_TABS: TabSpec[] = ["pdf", "png"];

export function toExportColumns(input: ExcelColumn[] = []): ExportColumn[] {
	return input.map(c => ({ ...c, on: !c.hidden }));
}

export function defaultExportState(
	initial: Partial<ExportRequest> = {},
	fallbackFormat: string = "pdf",
	richTabs: RichTab<any>[] = []
): ExportState {
	const paper = initial.paper ?? {};
	const sizeSpec = paper.size;
	let size = "auto";
	let customW = 210;
	let customH = 297;
	if (typeof sizeSpec === "string") {
		size = sizeSpec;
	} else if (sizeSpec && typeof sizeSpec === "object") {
		size = "custom";
		customW = sizeSpec.width;
		customH = sizeSpec.height;
	}

	const m = paper.margins;

	return {
		format: initial.format ?? fallbackFormat,
		skin: initial.skin ?? "light",
		size,
		landscape: paper.landscape ?? false,
		pageMode: paper.pageMode ?? "single",
		scale: paper.scale ?? 1.0,
		margins: {
			top: m?.top ?? 10,
			right: m?.right ?? 10,
			bottom: m?.bottom ?? 10,
			left: m?.left ?? 10,
		},
		excelVisual: initial.excel?.visual ?? false,
		columns: toExportColumns(initial.excel?.columns),
		extra: Object.fromEntries(
			richTabs.map(t => [t.id, resolveAccessor(t.accessor).get(initial)])
		),
		customMargins: !!m,
		customW,
		customH,
		fit: paper.fitSize ?? false,
		showHeader: !!paper.header,
		showFooter: !!paper.footer,
		header: paper.header
			? paper.header.indexOf("<") === -1
				? DEFAULT_HEADER_HTML.replace("{title}", paper.header)
				: paper.header
			: "",
		footer: paper.footer || DEFAULT_FOOTER_HTML,
		styles: paper.styles || [],
	};
}

const DEFAULT_HEADER_HTML =
	"<div style='font-size:12px;text-align:center;width:100%;font-family:Arial;'>{title}</div>";
const DEFAULT_FOOTER_HTML =
	"<div style='font-size:9px;text-align:right;width:100%;padding-right:10px;font-family:Arial;'>page <span class='pageNumber'></span> / <span class='totalPages'></span></div>";

function columnToBackend(c: ExportColumn): ExcelColumn {
	const { on, hidden, ...rest } = c;
	void on;
	void hidden;
	return rest as ExcelColumn;
}

export function buildExportRequest(
	s: ExportState,
	activeTab?: ExtraTab
): ExportRequest {
	const req: ExportRequest = {
		format: s.format,
		skin: s.skin,
	};

	if (s.format === "pdf" || s.format === "png") {
		const paper: PaperConfig = {
			size:
				s.size === "custom"
					? { width: s.customW, height: s.customH }
					: (s.size as SizeSpec),
			landscape: s.landscape,
			pageMode: s.pageMode,
		};
		if (s.pageMode === "single" && s.fit && s.size !== "auto") {
			paper.fitSize = true;
		}

		if (!s.fit) paper.scale = s.scale;

		if (s.format === "pdf") {
			if (s.customMargins) paper.margins = { ...s.margins };
			paper.header = s.showHeader ? s.header : "";
			paper.footer = s.showFooter ? s.footer || DEFAULT_FOOTER_HTML : "";

			if ((paper.footer || paper.header) && !paper.margins) {
				paper.margins = {
					top: 12,
					right: 10,
					bottom: 10,
					left: 10,
				};
			}
		}

		if (s.styles && s.styles.length) paper.styles = s.styles;
		req.paper = paper;
	} else if (s.format === "xlsx") {
		req.excel = {
			visual: s.excelVisual,
			columns: s.columns.filter(c => c.on).map(columnToBackend),
		};
	} else if (activeTab && isRich(activeTab)) {
		// Rich extra tab: let the consumer write its working value into the
		// request. Shallow tabs add nothing — req stays { format, skin }.
		resolveAccessor(activeTab.accessor).set(req, s.extra[activeTab.id]);
	}

	return req;
}
