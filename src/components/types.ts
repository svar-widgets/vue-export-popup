import type { Component } from "vue";

// Built-in rich tabs. Extra tabs are added via the `tabs` prop as objects.
export type ExportFormat = "pdf" | "png" | "xlsx";

export type ExportAppearance = "light" | "dark" | "print" | "bw";
export type PageMode = "single" | "poster" | "booklet";

export type SizeSpec =
	| "auto"
	| "a4"
	| "a3"
	| "a2"
	| "a1"
	| "a0"
	| "letter"
	| "legal"
	| { width: number; height: number };

export type RequestMargins = {
	top: number;
	bottom: number;
	left: number;
	right: number;
};

// Open-ended so consumer-supplied extra fields (width, type, …) flow through.
export type ExcelColumn = {
	id: string;
	label: string;
	hidden?: boolean;
	[key: string]: unknown;
};

export type ExcelConfig = {
	visual?: boolean;
	columns?: ExcelColumn[];
	dateFormat?: string;
	sheetNames?: string[];
	indent?: "native" | "spaces";
};

// Page-render options shared by the `pdf` and `png` formats. Grouped under
// `ExportRequest.paper` so the payload is organised by output family (page
// render vs spreadsheet), not by individual format. The pdf/png field split is
// a backend capability concern, not a structural rule — the type exposes the
// full page-render vocabulary and the renderer honours what it supports.
export type PaperConfig = {
	size?: SizeSpec;
	landscape?: boolean;
	pageMode?: PageMode;
	fitSize?: boolean;
	scale?: number;
	margins?: RequestMargins;
	header?: string;
	footer?: string;
	styles?: string[];
};

export type ExportRequest = {
	// Built-in ids ("pdf"/"png"/"xlsx") or any consumer-defined extra-tab id.
	format?: string;
	fileName?: string;
	data?: unknown;
	skin?: ExportAppearance;
	paper?: PaperConfig;
	excel?: ExcelConfig;
};

// ── Tab configuration ──────────────────────────────────────────────────────
// The `tabs` prop is a list of TabSpec: a built-in id string, or an extra-tab
// object. Extra tabs come in two kinds, discriminated by the `component` field.

// A settingless placeholder tab. `title`/`fileName` are consumer display
// strings rendered verbatim in the placeholder; they are NOT sent on export.
export type ShallowTab = {
	id: string;
	label: string;
	title?: string;
	fileName?: string;
};

// Bridges a rich tab's working value to/from the request. Two forms:
//  • a string `name` — shorthand: the working value is read verbatim from
//    `initial[name]` to seed, and written verbatim to `request[name]` on export;
//  • an object — `get` seeds the working value from the incoming config, `set`
//    writes the edited value into the request (full control over placement).
export type TabAccessor<TData = unknown> =
	| string
	| {
			get: (config: Partial<ExportRequest>) => TData;
			set: (config: ExportRequest, value: TData) => void;
	  };

// Props the widget passes to a rich tab's component.
export type RichTabProps<TData = unknown> = {
	value: TData;
	onchange: (value: TData) => void;
	_: (key: string) => string; // export-popup locale group function
};

// A rich extra tab: renders a consumer-supplied component, bridged via accessor.
export type RichTab<TData = unknown> = {
	id: string;
	label: string;
	component: Component<RichTabProps<TData>>;
	accessor: TabAccessor<TData>;
};

// `any` (not `unknown`) at the union boundary so a heterogeneous `tabs` array
// can hold rich tabs with differing `TData` — each `RichTab<X>` stays assignable.
export type ExtraTab = ShallowTab | RichTab<any>;

// A built-in id string, or an extra-tab object.
export type TabSpec = ExportFormat | ExtraTab;

// Internal column state: catalog row + the UI `on` toggle.
export type ExportColumn = ExcelColumn & { on: boolean };

// Option shape used by the Size dropdown. `width`/`height` (in mm) are
// required for fixed sheet sizes so the page-matrix hint can compute the
// number of pages; sentinel ids ("auto", "custom") omit them.
export type SizeOption = {
	id: string;
	label: string;
	width?: number;
	height?: number;
};

// Optional measurements of the exported HTML area, in CSS pixels. When
// supplied, `PaperTab` shows a page-count hint for poster/booklet layouts.
// `width`/`height` is the tile-able content (split across pages); `scaleWidth`
// /`scaleHeight` is the chrome region — added to the total in poster mode,
// repeated on every page in booklet mode.
export type HtmlSize = {
	width: number;
	height: number;
	scaleWidth: number;
	scaleHeight: number;
};

// Internal UI state. Fields mirror ExportRequest where structures match;
// the rest are UI-only (custom margin toggle, custom-dimensions memory,
// header/footer booleans that render to HTML at export time, etc.).
export type ExportState = {
	// Built-in id or extra-tab id of the active tab.
	format: string;
	skin: ExportAppearance;
	// SizeSpec string id, plus "custom" sentinel that pairs with customW/customH.
	size: string;
	landscape: boolean;
	pageMode: PageMode;
	scale: number;
	margins: RequestMargins;
	excelVisual: boolean;
	columns: ExportColumn[];

	// Per-rich-tab working values, keyed by tab id. Seeded from each rich tab's
	// accessor.get(initial); the active tab's value is serialized on export.
	extra: Record<string, unknown>;

	// UI-only:
	customMargins: boolean;
	customW: number;
	customH: number;
	fit: boolean;
	showHeader: boolean;
	showFooter: boolean;

	// from initial to result, no editing
	header: string;
	footer: string;
	styles: string[];
};

export type ExportPopupContextApi = Record<string, never>;
export type ExportPopupInstanceApi = Record<string, never>;
