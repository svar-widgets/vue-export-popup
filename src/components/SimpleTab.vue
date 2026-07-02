<script setup lang="ts">
import { inject, computed } from "vue";
import type { ILocale } from "@svar-ui/lib-dom";

const props = defineProps<{
	title?: string;
	fileName?: string;
}>();

const _ = inject<ILocale>("wx-i18n")!.getGroup("export-popup");
const msg = computed(() =>
	_("No additional options. Use the Export button below to download")
);
</script>

<template>
	<div class="wx-simple">
		<div class="wx-simple-icon">⎘</div>
		<div v-if="props.title" class="wx-simple-head">{{ props.title }}</div>
		<div>
			<template v-if="props.fileName">
{{ msg }}
				<span class="wx-mono">{{ props.fileName }}</span>.
</template><template v-else>{{ msg }}.</template>
		</div>
	</div>
</template>

<style scoped>
.wx-simple {
	padding: 24px 12px;
	text-align: center;
	color: var(--wx-color-font-alt);
	font-size: var(--wx-font-size);
	line-height: var(--wx-line-height);
}
.wx-simple-icon {
	font-size: 36px;
	margin-bottom: 8px;
	opacity: 0.5;
}
.wx-simple-head {
	color: var(--wx-color-font);
	font-weight: var(--wx-font-weight-md);
	margin-bottom: 4px;
}
.wx-mono {
	font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
</style>
