<script setup lang="ts">
import { inject, computed } from "vue";
import {
	Checkbox,
	Counter,
	Segmented,
	Select,
	Slider,
} from "@svar-ui/vue-core";
import type { ILocale } from "@svar-ui/lib-dom";

import {
	APPEARANCE_OPTIONS,
	ORIENTATION_OPTIONS,
} from "../defaults.js";
import type {
	ExportState,
	HtmlSize,
	PageMode,
	SizeOption,
} from "./types.js";

const _ = inject<ILocale>("wx-i18n")!.getGroup("export-popup");

function localizeOptions<T extends { label?: string }>(list: T[]): T[] {
	return list.map(o =>
		o.label ? { ...o, label: _(o.label) } : { ...o }
	);
}

type Props = {
	s: ExportState;
	advancedOpen: boolean;
	sizeOptions: SizeOption[];
	htmlSize?: HtmlSize;
	onAdvancedToggle: () => void;
};

const props = defineProps<Props>();

const autoSize = computed(() => props.s.size === "auto");
const scaleDisabled = computed(() => props.s.fit);
const orientDisabled = computed(() => autoSize.value);

const layoutOptions = computed(() =>
	localizeOptions([
		{ id: "single", label: "Default" },
		{ id: "poster", label: "Poster" },
		{ id: "booklet", label: "Booklet" },
	])
);

const cAppearanceOptions = computed(() => localizeOptions(APPEARANCE_OPTIONS));
const cOrientationOptions = computed(() => localizeOptions(ORIENTATION_OPTIONS));
const cSizeOptions = computed(() => localizeOptions(props.sizeOptions));

type MarginKey = "top" | "right" | "bottom" | "left";
const NO_MARGINS: Record<MarginKey, number> = {
	top: 0,
	right: 0,
	bottom: 0,
	left: 0,
};
const MARGIN_KEYS: Array<[MarginKey, string]> = [
	["top", "T"],
	["right", "R"],
	["bottom", "B"],
	["left", "L"],
];

function changeLayout({ value }: { value: string | number }) {
	const v = value as PageMode;
	props.s.pageMode = v;
	if (v !== "single" && props.s.size === "auto") props.s.size = "a4";
	if (v !== "single" && props.s.fit) props.s.fit = false;
}

function setMargin(key: MarginKey, v: number) {
	props.s.margins = { ...props.s.margins, [key]: v };
}

const PX_PER_MM = 3.78;

function sheetDim(): [number, number] | null {
	if (props.s.size === "custom") return [props.s.customW, props.s.customH];
	const opt = props.sizeOptions.find(o => o.id === props.s.size);
	if (!opt || opt.width == null || opt.height == null) return null;
	return [opt.width, opt.height];
}

function pageMatrix(html: HtmlSize) {
	if (props.s.pageMode === "single") return { cols: 1, rows: 1 };
	const dim = sheetDim();
	if (!dim) return { cols: 1, rows: 1 };
	const [a, b] = props.s.landscape ? [dim[1], dim[0]] : dim;
	const margins = props.s.customMargins ? props.s.margins : NO_MARGINS;
	const usableW = (a - margins.left - margins.right) * PX_PER_MM;
	const usableH = (b - margins.top - margins.bottom) * PX_PER_MM;
	if (usableW <= 0 || usableH <= 0) return { cols: 1, rows: 1 };

	if (props.s.pageMode === "booklet") {
		const perPageW = usableW - html.scaleWidth * props.s.scale;
		const perPageH = usableH - html.scaleHeight * props.s.scale;
		if (perPageW <= 0 || perPageH <= 0) return { cols: 1, rows: 1 };
		return {
			cols: Math.max(1, Math.ceil((html.width * props.s.scale) / perPageW)),
			rows: Math.max(1, Math.ceil((html.height * props.s.scale) / perPageH)),
		};
	}

	const totalW = (html.width + html.scaleWidth) * props.s.scale;
	const totalH = (html.height + html.scaleHeight) * props.s.scale;
	return {
		cols: Math.max(1, Math.ceil(totalW / usableW)),
		rows: Math.max(1, Math.ceil(totalH / usableH)),
	};
}

const showHint = computed(() =>
	!!props.htmlSize && props.s.pageMode !== "single" && props.s.size !== "auto"
);
const matrix = computed(() => props.htmlSize ? pageMatrix(props.htmlSize) : null);
const sizeLabel = computed(() =>
	_(props.sizeOptions.find(o => o.id === props.s.size)?.label || props.s.size)
);

const pageHintText = computed(() => {
	if (!matrix.value) return "";
	const n = matrix.value.cols * matrix.value.rows;
	const grid = `${matrix.value.cols}\u00d7${matrix.value.rows}`;
	const orient = _(props.s.landscape ? "Landscape" : "Portrait");
	return _("pageHint")
		.replace("{n}", String(n))
		.replace("{matrix}", grid)
		.replace("{size}", sizeLabel.value)
		.replace("{orientation}", orient);
});
</script>

<template>
	<div class="wx-field-inline">
		<div class="wx-field-label">{{ _("Appearance") }}</div>
		<Select
			:value="props.s.skin"
			:options="cAppearanceOptions"
			:onchange="({ value }: any) =>
				(props.s.skin = value as ExportState['skin'])"
		/>
	</div>

	<div class="wx-divider">{{ _("Page") }}</div>

	<div class="wx-field-inline">
		<div class="wx-field-label">{{ _("Size") }}</div>
		<div>
			<Select
				:value="props.s.size"
				:options="cSizeOptions"
				:onchange="({ value }: any) => (props.s.size = value as string)"
			/>
			<div v-if="props.s.size === 'custom'" class="wx-custom-size">
				<Counter
					:min="1"
					:step="1"
					:value="props.s.customW"
					:onchange="({ value }: any) => (props.s.customW = value)"
				/>
				<span class="wx-mm">mm</span>
				<span class="wx-x">&times;</span>
				<Counter
					:min="1"
					:step="1"
					:value="props.s.customH"
					:onchange="({ value }: any) => (props.s.customH = value)"
				/>
				<span class="wx-mm">mm</span>
			</div>
		</div>
	</div>

	<div class="wx-field-inline" :class="{ 'wx-disabled': orientDisabled }">
		<div class="wx-field-label">{{ _("Orientation") }}</div>
		<div>
			<Segmented
				:options="cOrientationOptions"
				:value="props.s.landscape ? 'landscape' : 'portrait'"
				:onchange="({ value }: any) => (props.s.landscape = value === 'landscape')"
			/>
		</div>
	</div>

	<div class="wx-field-inline">
		<div class="wx-field-label">{{ _("Layout") }}</div>
		<div>
			<Segmented
				:options="layoutOptions"
				:value="props.s.pageMode"
				:onchange="changeLayout"
			/>
			<div v-if="showHint && matrix" class="wx-page-hint">
				{{ pageHintText }}
			</div>
		</div>
	</div>

	<div class="wx-divider">{{ _("Output") }}</div>

	<div class="wx-field-inline" :class="{ 'wx-disabled': scaleDisabled }">
		<div class="wx-field-label">{{ _("Scale") }}</div>
		<div class="wx-scale">
			<Slider
				:min="0.1"
				:max="2.0"
				:step="0.05"
				:value="props.s.scale"
				:disabled="scaleDisabled"
				:onchange="({ value }: any) => (props.s.scale = value)"
			/>
			<span class="wx-scale-value">{{ props.s.scale.toFixed(2) }}&times;</span>
		</div>
	</div>

	<div v-if="props.s.pageMode === 'single'" class="wx-field-inline" :class="{ 'wx-disabled': autoSize }">
		<div class="wx-field-label">{{ _("Fit to page") }}</div>
		<Checkbox
			:value="props.s.fit"
			:disabled="autoSize"
			:onchange="({ value }: any) => (props.s.fit = value)"
			:label="_('Shrink to one page')"
		/>
	</div>

	<div v-if="props.s.format === 'pdf'" class="wx-advanced">
		<button
			type="button"
			class="wx-advanced-toggle"
			:onclick="props.onAdvancedToggle"
		>
			<span class="wx-advanced-caret" :class="{ 'wx-open': props.advancedOpen }">&#x25b8;</span>
			{{ _("Advanced") }}
		</button>
		<div v-if="props.advancedOpen" class="wx-advanced-body">
			<div class="wx-field-inline">
				<div class="wx-field-label">{{ _("Page chrome") }}</div>
				<div class="wx-chrome">
					<Checkbox
						:value="props.s.customMargins"
						:onchange="({ value }: any) => (props.s.customMargins = value)"
						:label="_('set custom margins')"
					/>
					<div v-if="props.s.customMargins" class="wx-margin-inputs">
						<span
							v-for="[k, label] in MARGIN_KEYS"
							:key="k"
							class="wx-margin-row"
						>
							<span class="wx-margin-label">{{ label }}</span>
							<Counter
								:min="0"
								:step="1"
								:value="props.s.margins[k]"
								:onchange="({ value }: any) =>
									setMargin(k, value)"
							/>
						</span>
					</div>
					<Checkbox
						v-if="props.s.header"
						:value="props.s.showHeader"
						:onchange="({ value }: any) => (props.s.showHeader = value)"
						:label="_('Include header')"
					/>
					<Checkbox
						:value="props.s.showFooter"
						:onchange="({ value }: any) => (props.s.showFooter = value)"
						:label="_('Include page numbers / footer')"
					/>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.wx-page-hint {
	margin-top: 8px;
	padding: 8px 10px;
	background: var(--wx-color-primary-selected);
	border-radius: var(--wx-border-radius);
	font-size: var(--wx-font-size-sm);
	color: var(--wx-color-primary);
	font-weight: var(--wx-font-weight-md);
}

.wx-custom-size {
	margin-top: 8px;
	display: flex;
	gap: 6px;
	align-items: center;
	flex-wrap: wrap;
}
.wx-custom-size :deep(.wx-input) {
	width: 43px;
}
.wx-mm,
.wx-x {
	font-size: var(--wx-font-size-sm);
	color: var(--wx-color-font-alt);
}
.wx-x {
	margin: 0 4px;
}

.wx-scale {
	display: flex;
	align-items: center;
	gap: 10px;
}
.wx-scale :deep(.wx-slider) {
	flex: 1;
}
.wx-scale-value {
	font-size: var(--wx-font-size);
	color: var(--wx-color-font);
	font-variant-numeric: tabular-nums;
	min-width: 44px;
	text-align: right;
}

.wx-advanced {
	margin-top: 8px;
}
.wx-advanced-toggle {
	background: transparent;
	border: 0;
	padding: 8px 0;
	cursor: pointer;
	color: var(--wx-color-font);
	font-family: inherit;
	font-size: var(--wx-font-size);
	font-weight: var(--wx-font-weight-md);
	display: flex;
	align-items: center;
	gap: 6px;
}
.wx-advanced-caret {
	display: inline-block;
	transform: rotate(0deg);
	transition: transform 0.15s;
	color: var(--wx-color-font-alt);
}
.wx-advanced-caret.wx-open {
	transform: rotate(90deg);
}
.wx-advanced-body {
	padding: 12px 12px 4px;
	background: var(--wx-background-alt);
	border-radius: var(--wx-border-radius);
}
.wx-advanced-body .wx-field-inline:first-child {
	padding-bottom: 8px;
}
.wx-margins {
	display: flex;
	flex-direction: column;
	gap: 8px;
	align-items: flex-start;
}
.wx-margin-inputs {
	display: flex;
	gap: 8px;
	align-items: center;
	flex-wrap: wrap;
	margin: 8px 4px;
}
.wx-margin-row {
	display: inline-flex;
	align-items: center;
	gap: 4px;
}
.wx-margin-label {
	font-size: var(--wx-font-size-sm);
	color: var(--wx-color-font-alt);
	width: 12px;
}
.wx-chrome {
	display: flex;
	flex-direction: column;
	gap: 4px;
}
</style>
