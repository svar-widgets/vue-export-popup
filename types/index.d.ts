import { DefineComponent } from "vue";
import type { TPosition } from "@svar-ui/lib-dom";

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
	format?: string;
	fileName?: string;
	data?: unknown;
	skin?: ExportAppearance;
	paper?: PaperConfig;
	excel?: ExcelConfig;
};

export type ShallowTab = {
	id: string;
	label: string;
	title?: string;
	fileName?: string;
};

export type TabAccessor<TData = unknown> =
	| string
	| {
			get: (config: Partial<ExportRequest>) => TData;
			set: (config: ExportRequest, value: TData) => void;
	  };

export type RichTabProps<TData = unknown> = {
	value: TData;
	onchange: (value: TData) => void;
	_: (key: string) => string;
};

export type RichTab<TData = unknown> = {
	id: string;
	label: string;
	component: DefineComponent<RichTabProps<TData>>;
	accessor: TabAccessor<TData>;
};

export type ExtraTab = ShallowTab | RichTab<any>;
export type TabSpec = ExportFormat | ExtraTab;

export type SizeOption = {
	id: string;
	label: string;
	width?: number;
	height?: number;
};

export type HtmlSize = {
	width: number;
	height: number;
	scaleWidth: number;
	scaleHeight: number;
};

declare const ExportPopup: DefineComponent<{
	title?: string;
	tabs?: TabSpec[];
	initial?: Partial<ExportRequest>;
	excelTimeline?: boolean;
	sizeOptions?: SizeOption[];
	htmlSize?: HtmlSize;
	statusText?: string;
	left?: number;
	top?: number;
	at?: TPosition;
	parent?: HTMLElement;
	onexport?: (request: ExportRequest) => void;
	onclose?: () => void;
}>;

export { ExportPopup };
