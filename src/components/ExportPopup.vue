<script setup lang="ts">
import { ref, computed, provide, inject, onMounted } from "vue";
import { Popup, Portal } from "@svar-ui/vue-core";
import { locale as makeLocale, type ILocale, type TPosition } from "@svar-ui/lib-dom";
import { en as coreEn } from "@svar-ui/core-locales";
import { en } from "@svar-ui/export-popup-locales";

import Layout from "./Layout.vue";

import { DEFAULT_TABS, SIZE_OPTIONS } from "../defaults";
import type { ExportRequest, HtmlSize, SizeOption, TabSpec } from "./types";

const words = { ...coreEn, ...en };
let i18n = inject<ILocale | undefined>("wx-i18n", undefined);
if (!i18n) i18n = makeLocale(words);
else i18n = i18n.extend(words, true);
provide("wx-i18n", i18n);

type Props = {
	title?: string;
	tabs?: TabSpec[];
	initial?: Partial<ExportRequest>;
	excelTimeline?: boolean;
	sizeOptions?: SizeOption[];
	htmlSize?: HtmlSize;
	statusText?: string;

	// core Popup positioning props
	left?: number;
	top?: number;
	at?: TPosition;
	parent?: HTMLElement;

	// callbacks
	onexport?: (request: ExportRequest) => void;
	onclose?: () => void;
};

const props = withDefaults(defineProps<Props>(), {
	title: "",
	excelTimeline: false,
	sizeOptions: () => SIZE_OPTIONS,
	left: 0,
	top: 0,
	at: "bottom",
});

const resolvedTabs = computed(() =>
	props.tabs && props.tabs.length ? props.tabs : DEFAULT_TABS
);

const anchorNode = ref<HTMLElement | undefined>();
const resolvedParent = ref<HTMLElement | undefined>(props.parent);

onMounted(() => {
	if (!resolvedParent.value && anchorNode.value?.parentNode) {
		resolvedParent.value = anchorNode.value.parentNode as HTMLElement;
	}
});

function handleCancel() {
	props.onclose?.();
}
</script>

<template>
	<Portal>
		<Popup
			:left="props.left"
			:top="props.top"
			:at="props.at"
			:parent="resolvedParent"
			:oncancel="handleCancel"
		>
			<Layout
				:htmlSize="props.htmlSize"
				:title="props.title"
				:tabs="resolvedTabs"
				:initial="props.initial"
				:excelTimeline="props.excelTimeline"
				:sizeOptions="props.sizeOptions"
				:statusText="props.statusText"
				:onexport="props.onexport"
				:onclose="props.onclose"
			/>
		</Popup>
	</Portal>
	<span ref="anchorNode" class="wx-ep-anchor"></span>
</template>

<style scoped>
.wx-ep-anchor {
	display: none;
}
</style>
