<script setup lang="ts">
defineOptions({ name: "ExportPopupLocales" });

import { ref, reactive, computed } from "vue";
import { ExportPopup } from "../../src/index.js";
import type { TabSpec } from "@svar-ui/vue-export-popup";
import { Button, Locale } from "@svar-ui/vue-core";
import * as core from "@svar-ui/core-locales";
import * as widget from "@svar-ui/export-popup-locales";

type Lang = "en" | "de" | "es" | "fr" | "it" | "ja" | "pt" | "ru" | "cn";

const LANGS: Array<{ id: Lang; label: string; title: string }> = [
	{ id: "en", label: "English", title: "Export" },
	{ id: "de", label: "Deutsch", title: "Exportieren" },
	{ id: "es", label: "Español", title: "Exportar" },
	{ id: "fr", label: "Français", title: "Exporter" },
	{ id: "it", label: "Italiano", title: "Esporta" },
	{ id: "ja", label: "日本語", title: "エクスポート" },
	{ id: "pt", label: "Português", title: "Exportar" },
	{ id: "ru", label: "Русский", title: "Экспорт" },
	{ id: "cn", label: "中文", title: "导出" },
];

const WORDS = Object.fromEntries(
	LANGS.map(({ id }) => [id, { ...core[id], ...widget[id] }])
) as Record<Lang, Record<string, unknown>>;

const open = ref<Lang | null>(null);
const anchors = reactive<Record<Lang, HTMLElement | undefined>>(
	Object.fromEntries(LANGS.map(l => [l.id, undefined])) as Record<
		Lang,
		HTMLElement | undefined
	>
);

const initial = {
	excel: {
		columns: [
			{ id: "id", label: "ID", width: 60, type: "string", hidden: true },
			{ id: "text", label: "Task name", width: 200, type: "string" },
			{ id: "start", label: "Start date", width: 100, type: "date" },
			{ id: "end", label: "End date", width: 100, type: "date" },
			{ id: "duration", label: "Duration", width: 80, type: "number" },
			{ id: "progress", label: "Progress", width: 80, type: "progress" },
		],
	},
};

const htmlSize = {
	width: 2720,
	height: 3976,
	scaleWidth: 280,
	scaleHeight: 56,
};

// A shallow tab — its `label` and the generic placeholder line localize via
// the active <Locale>; the verbatim title/fileName stay as given.
const tabs: TabSpec[] = [
	"pdf",
	"png",
	"xlsx",
	{
		id: "mspx",
		label: "MS Project XML",
		title: "Microsoft Project XML",
		fileName: "project.xml",
	},
];

function toggle(id: Lang) {
	open.value = open.value === id ? null : id;
}
function onexport(request: unknown) {
	console.log("export", request);
	open.value = null;
}
function onclose() {
	open.value = null;
}

const activeLang = computed(() =>
	open.value ? LANGS.find(l => l.id === open.value) : null
);
</script>

<template>
	<div class="demo">
		<div class="row">
			<div
				v-for="lang in LANGS"
				:key="lang.id"
				:ref="(el: any) => { anchors[lang.id] = el }"
			>
				<Button :onclick="() => toggle(lang.id)">{{ lang.label }}</Button>
			</div>
		</div>

		<Locale v-if="activeLang && anchors[activeLang.id]" :words="WORDS[activeLang.id]">
			<ExportPopup
				:title="activeLang.title"
				:tabs="tabs"
				:initial="initial"
				:htmlSize="htmlSize"
				:excelTimeline="true"
				:parent="anchors[activeLang.id]"
				at="bottom-start"
				:onexport="onexport"
				:onclose="onclose"
			/>
		</Locale>
	</div>
</template>

<style scoped>
.demo {
	padding: 40px;
}
.row {
	display: flex;
	gap: 12px;
	flex-wrap: wrap;
}
</style>
