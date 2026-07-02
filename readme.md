<div align="center">

# SVAR Vue Export Popup

</div>

<div align="center">

[![npm](https://img.shields.io/npm/v/@svar-ui/vue-export-popup.svg)](https://www.npmjs.com/package/@svar-ui/vue-export-popup)
[![License](https://img.shields.io/github/license/svar-widgets/vue-export-popup)](https://github.com/svar-widgets/vue-export-popup/blob/main/license.txt)
[![npm downloads](https://img.shields.io/npm/dm/@svar-ui/vue-export-popup.svg)](https://www.npmjs.com/package/@svar-ui/vue-export-popup)

</div>

[SVAR Vue Export Popup](https://svar.dev/) is a portal-mounted popup that collects export options from the user and emits a structured export request for Vue apps. It supports PDF, PNG, and Excel formats, page and layout setup, selectable Excel columns, and consumer-defined custom export tabs.

The widget comes with full TypeScript support, an extensible tabs API, and flexible CSS styling. It builds the export request from the current UI state and hands it to your backend — it never downloads a file by itself.

### ✨ Key Features

- Built-in PDF, PNG, and Excel (XLSX) export tabs
- Paper setup, Layout modes, Presets
- Excel column selection with drag-to-reorder
- Light and dark themes
- Full TypeScript support

### :hammer_and_wrench: How to Use

To install SVAR Vue Export Popup:

```
npm install @svar-ui/vue-export-popup
```

To use the widget, simply import the package and include the component in your Vue file:

```vue
<script setup>
import { ref } from "vue";
import { ExportPopup } from "@svar-ui/vue-export-popup";

const open = ref(false);
const anchor = ref();

function onexport(request) {
	// send the request to your export service, then close
	fetch("/api/export", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(request),
	});
	open.value = false;
}
</script>

<template>
	<button ref="anchor" @click="open = true">Export…</button>

	<ExportPopup
		v-if="open"
		title="Export"
		:parent="anchor"
		:onexport="onexport"
		:onclose="() => (open = false)"
	/>
</template>
```


### :star: Show Your Support

If SVAR Vue Export Popup helps your project, [give us a star](https://github.com/svar-widgets/vue-export-popup/)! It helps us reach more developers and keeps us motivated to add new features.

### :speech_balloon: Need Help?

[Post an Issue](https://github.com/svar-widgets/vue-export-popup/issues/) or use our [community forum](https://forum.svar.dev).
