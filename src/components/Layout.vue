<script setup lang="ts">
defineOptions({ name: "ExportPopupLayout" });

import { ref, reactive, computed, nextTick, inject, toRaw } from "vue";
import { Button, Tabs } from "@svar-ui/vue-core";
import type { ILocale } from "@svar-ui/lib-dom";

import {
	FORMAT_LABEL,
	buildExportRequest,
	defaultExportState,
	isExtra,
	isRich,
} from "../defaults.js";

import type {
	ExportRequest,
	ExportState,
	ExtraTab,
	HtmlSize,
	SizeOption,
	TabSpec,
} from "./types";
import PaperTab from "./PaperTab.vue";
import ExcelTab from "./ExcelTab.vue";
import SimpleTab from "./SimpleTab.vue";

const _ = inject<ILocale>("wx-i18n")!.getGroup("export-popup");

type Props = {
	title: string;
	tabs: TabSpec[];
	initial?: Partial<ExportRequest>;
	excelTimeline?: boolean;
	sizeOptions: SizeOption[];
	htmlSize?: HtmlSize;
	statusText?: string;
	onexport?: (request: ExportRequest) => void;
	onclose?: () => void;
};

const props = withDefaults(defineProps<Props>(), {
	excelTimeline: false,
});

// One-shot seed from props. `tabs` mixes built-in id strings and extra-tab
// objects; resolve the id list and the rich tabs whose state we must seed.
const tabIds = props.tabs.map(t => (typeof t === "string" ? t : t.id));
// Use the supplied format only if it matches a tab; else fall back to first.
const fallbackFormat = tabIds[0] || "pdf";
const richTabs = props.tabs.filter(isExtra).filter(isRich);
const initialState =
	props.initial?.format && !tabIds.includes(props.initial.format)
		? { ...props.initial, format: fallbackFormat }
		: props.initial;

const s = reactive<ExportState>(
	defaultExportState(initialState, fallbackFormat, richTabs)
);
const advancedOpen = ref(false);
const bodyEl = ref<HTMLDivElement | null>(null);

async function toggleAdvanced() {
	advancedOpen.value = !advancedOpen.value;
	if (advancedOpen.value) {
		await nextTick();
		if (bodyEl.value) bodyEl.value.scrollTop = 1e6;
	}
}

const tabOptions = computed(() =>
	props.tabs.map(t =>
		typeof t === "string"
			? { id: t, label: _(FORMAT_LABEL[t] || t) }
			: { id: t.id, label: _(t.label) }
	)
);

const extraTabs = computed<ExtraTab[]>(() => props.tabs.filter(isExtra));
const activeExtra = computed(() => extraTabs.value.find(t => t.id === s.format));

const isPaper = computed(() => s.format === "pdf" || s.format === "png");

function changeFormat({ value }: { value: string | number }) {
	s.format = value as string;
}

function doExport() {
	const snap = { ...toRaw(s) } as ExportState;
	props.onexport?.(buildExportRequest(snap, activeExtra.value));
}
function doClose() {
	props.onclose?.();
}
</script>

<template>
	<div class="wx-export-popup">
		<div class="wx-header">
			<div class="wx-title">{{ title }}</div>
			<button
				type="button"
				class="wx-close"
				:aria-label="_('Close')"
				@click="doClose"
			>
				&times;
			</button>
		</div>

		<div class="wx-tabs">
			<Tabs
				:options="tabOptions"
				:value="s.format"
				:onchange="changeFormat"
			/>
		</div>

		<div class="wx-body" ref="bodyEl">
			<ExcelTab
				v-if="s.format === 'xlsx'"
				:s="s"
				:allowTimeline="excelTimeline"
			/>
			<PaperTab
				v-else-if="isPaper"
				:s="s"
				:advancedOpen="advancedOpen"
				:sizeOptions="sizeOptions"
				:htmlSize="htmlSize"
				:onAdvancedToggle="toggleAdvanced"
			/>
			<template v-else-if="activeExtra">
				<component
					v-if="isRich(activeExtra)"
					:is="activeExtra.component"
					:value="s.extra[activeExtra.id]"
					:onchange="(v: unknown) => (s.extra[activeExtra.id] = v)"
					:_="_"
				/>
				<SimpleTab
					v-else
					:title="activeExtra.title"
					:fileName="activeExtra.fileName"
				/>
			</template>
		</div>

		<div class="wx-footer">
			<div v-if="statusText" class="wx-status">
				<span class="wx-status-dot"></span>
				<span>{{ statusText }}</span>
			</div>
			<span v-else></span>
			<div class="wx-actions">
				<Button :onclick="doClose">{{ _("Cancel") }}</Button>
				<Button type="primary" :onclick="doExport">{{ _("Export") }}</Button>
			</div>
		</div>
	</div>
</template>

<style scoped>
.wx-export-popup {
	width: 540px;
	max-width: 100%;
	max-height: 640px;
	display: flex;
	flex-direction: column;
	background: var(--wx-background);
	color: var(--wx-color-font);
	font-family: var(--wx-font-family);
	font-size: var(--wx-font-size);
	line-height: var(--wx-line-height);
	overflow: hidden;
}

.wx-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 14px 20px 10px;
}
.wx-title {
	font-size: var(--wx-font-size-hd);
	font-weight: var(--wx-font-weight-md);
	color: var(--wx-color-font);
}
.wx-close {
	background: transparent;
	border: 0;
	font-size: 22px;
	line-height: 1;
	padding: 4px 8px;
	color: var(--wx-color-font-alt);
	cursor: pointer;
}
.wx-close:hover {
	color: var(--wx-color-font);
}

.wx-export-popup > .wx-tabs {
	padding: 0 20px;
	border-bottom: var(--wx-border);
}
.wx-tabs :deep(.wx-tabs) {
	display: flex;
	gap: 4px;
}

.wx-body {
	padding: 18px 20px 16px;
	overflow: auto;
	flex: 1;
}

/* Shared field/divider/hint styles for tab components. Scoped to the
   popup root so child tab components can reuse these class names. */
.wx-export-popup :deep(.wx-field-inline),
.wx-export-popup :deep(.wx-field-block) {
	display: grid;
	align-items: center;
	gap: 12px;
	margin-bottom: 10px;
}
.wx-export-popup :deep(.wx-field-inline) {
	grid-template-columns: 140px 1fr;
}
.wx-export-popup :deep(.wx-field-block) {
	grid-template-columns: 140px 1fr;
	align-items: start;
}
.wx-export-popup :deep(.wx-field-block .wx-field-label) {
	padding-top: 6px;
}
.wx-export-popup :deep(.wx-field-inline.wx-disabled) {
	opacity: 0.5;
	pointer-events: none;
}
.wx-export-popup :deep(.wx-field-label) {
	font-size: var(--wx-font-size);
	color: var(--wx-color-font-alt);
	font-weight: var(--wx-font-weight);
}
.wx-export-popup :deep(.wx-divider) {
	margin-top: 14px;
	margin-bottom: 10px;
	padding-top: 12px;
	border-top: var(--wx-border);
	font-size: var(--wx-font-size-sm);
	font-weight: var(--wx-font-weight-b);
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: var(--wx-color-font-alt);
}
.wx-export-popup :deep(.wx-hint-text) {
	font-size: var(--wx-font-size-sm);
	color: var(--wx-color-font-alt);
	margin-top: 6px;
}

.wx-footer {
	padding: 12px 20px;
	border-top: var(--wx-border);
	background: var(--wx-background);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
}
.wx-status {
	display: flex;
	align-items: center;
	gap: 6px;
	font-size: var(--wx-font-size-sm);
	color: var(--wx-color-font-alt);
}
.wx-status-dot {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: var(--wx-color-success);
	display: inline-block;
}
.wx-actions {
	display: flex;
	gap: 8px;
}
</style>
