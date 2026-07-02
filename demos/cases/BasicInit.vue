<script setup lang="ts">
import { ref } from "vue";
import { ExportPopup } from "../../src/index.js";
import type { TabSpec } from "@svar-ui/vue-export-popup";
import { Button } from "@svar-ui/vue-core";

type Variant = "gantt" | "kanban" | "minimal";

const openVariant = ref<Variant | null>(null);
const ganttAnchor = ref<HTMLElement>();
const kanbanAnchor = ref<HTMLElement>();
const minimalAnchor = ref<HTMLElement>();

// Approximate measurements of a 142-row Gantt spanning ~34 months:
// task list column ≈ 280px, timeline label ≈ 56px, body ≈ 2720×3976.
const ganttHtmlSize = {
	width: 2720,
	height: 3976,
	scaleWidth: 280,
	scaleHeight: 56,
};

const ganttInitial = {
	excel: {
		columns: [
			{ id: "id", label: "ID", width: 60, type: "string", hidden: true },
			{ id: "text", label: "Task name", width: 200, type: "string" },
			{ id: "start", label: "Start date", width: 100, type: "date" },
			{ id: "end", label: "End date", width: 100, type: "date" },
			{ id: "duration", label: "Duration", width: 80, type: "number" },
			{
				id: "progress",
				label: "Progress",
				width: 80,
				type: "progress",
			},
			{
				id: "type",
				label: "Type",
				width: 80,
				type: "string",
				hidden: true,
			},
			{
				id: "parent",
				label: "Parent",
				width: 60,
				type: "string",
				hidden: true,
			},
		],
	},
};

const kanbanInitial = {
	excel: {
		columns: [
			{ id: "id", label: "ID", width: 60, type: "string", hidden: true },
			{ id: "title", label: "Card", width: 220, type: "string" },
			{ id: "column", label: "Column", width: 100, type: "string" },
			{ id: "assignee", label: "Assignee", width: 140, type: "string" },
			{ id: "priority", label: "Priority", width: 80, type: "string" },
			{ id: "due", label: "Due date", width: 100, type: "date" },
			{
				id: "labels",
				label: "Labels",
				width: 160,
				type: "string",
				hidden: true,
			},
		],
	},
};

// Shallow extra tab — a settingless placeholder (the old built-in mspx is
// now just a configured tab). title/fileName show in the placeholder only.
const mspxTab: TabSpec = {
	id: "mspx",
	label: "MS Project XML",
	title: "Microsoft Project XML",
	fileName: "project.xml",
};

const ganttTabs: TabSpec[] = ["pdf", "png", "xlsx", mspxTab];
const kanbanTabs: TabSpec[] = ["pdf", "png", "xlsx"];

function toggle(v: Variant) {
	openVariant.value = openVariant.value === v ? null : v;
}

function onexport(request: unknown) {
	console.log("export", request);
	openVariant.value = null;
}
function onclose() {
	openVariant.value = null;
}
</script>

<template>
	<div class="demo">
		<div class="row">
			<div ref="ganttAnchor">
				<Button :onclick="() => toggle('gantt')">Open Gantt</Button>
			</div>
			<div ref="kanbanAnchor">
				<Button :onclick="() => toggle('kanban')">Open Kanban</Button>
			</div>
			<div ref="minimalAnchor">
				<Button :onclick="() => toggle('minimal')">Open Minimal</Button>
			</div>
		</div>

		<ExportPopup
			v-if="openVariant === 'gantt' && ganttAnchor"
			title="Export — Gantt chart"
			:tabs="ganttTabs"
			:initial="ganttInitial"
			:htmlSize="ganttHtmlSize"
			:excelTimeline="true"
			statusText="142 tasks · Mar 2024 – Dec 2026 · 4 filters active"
			:parent="ganttAnchor"
			at="bottom-start"
			:onexport="onexport"
			:onclose="onclose"
		/>

		<ExportPopup
			v-if="openVariant === 'kanban' && kanbanAnchor"
			title="Export — Kanban board"
			:tabs="kanbanTabs"
			:initial="kanbanInitial"
			statusText="3 columns · 47 cards · &quot;My team&quot; filter"
			:parent="kanbanAnchor"
			at="bottom-start"
			:onexport="onexport"
			:onclose="onclose"
		/>

		<ExportPopup
			v-if="openVariant === 'minimal' && minimalAnchor"
			:parent="minimalAnchor"
			at="bottom-start"
			:onexport="onexport"
			:onclose="onclose"
		/>
	</div>
</template>

<style scoped>
.demo {
	padding: 40px;
}
.row {
	display: flex;
	gap: 12px;
}
</style>
