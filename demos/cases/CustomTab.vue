<script setup lang="ts">
import { ref } from "vue";
import { ExportPopup } from "../../src/index.js";
import type { TabSpec } from "@svar-ui/vue-export-popup";
import { Button } from "@svar-ui/vue-core";
import ReportTab from "../custom/ReportTab.vue";

const open = ref(false);
const anchor = ref<HTMLElement>();

const reportTab: TabSpec = {
	id: "report",
	label: "Report",
	component: ReportTab,
	accessor: {
		get: () => ({ reportTitle: "Quarterly report", includeSummary: true }),
		set: (req, value) => {
			req.data = { report: value };
			req.fileName = "report.docx";
		},
	},
};

const tabs: TabSpec[] = ["pdf", "png", "xlsx", reportTab];

function onexport(request: unknown) {
	console.log("export", request);
	open.value = false;
}
function onclose() {
	open.value = false;
}
</script>

<template>
	<div class="demo">
		<div ref="anchor">
			<Button :onclick="() => (open = !open)">Open export with custom tab</Button>
		</div>

		<ExportPopup
			v-if="open && anchor"
			title="Export — custom tab"
			:tabs="tabs"
			statusText="Open the Report tab to edit custom options"
			:parent="anchor"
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
</style>
