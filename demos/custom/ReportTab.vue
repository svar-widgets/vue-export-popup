<script setup lang="ts">
import { Text, Checkbox } from "@svar-ui/vue-core";

// Working value shape this rich tab edits. The widget seeds it from the
// tab's accessor.get() and serializes it via accessor.set() on export.
type Data = { reportTitle: string; includeSummary: boolean };

type Props = {
	value: Data;
	onchange: (value: Data) => void;
	_: (key: string) => string;
};

const props = defineProps<Props>();
</script>

<template>
	<div class="wx-field-inline">
		<div class="wx-field-label">{{ props._("Report title") }}</div>
		<Text
			:value="props.value.reportTitle"
			:onchange="({ value: v }: any) => props.onchange({ ...props.value, reportTitle: v as string })"
		/>
	</div>

	<div class="wx-field-inline">
		<div class="wx-field-label">{{ props._("Summary") }}</div>
		<Checkbox
			:value="props.value.includeSummary"
			:onchange="({ value: v }: any) =>
				props.onchange({ ...props.value, includeSummary: v })"
			:label="props._('Include executive summary')"
		/>
	</div>
</template>
