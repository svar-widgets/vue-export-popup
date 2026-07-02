import { createApp } from "vue";
import Index from "./common/Index.vue";
import { router } from "./common/helpers";

import { Button, Segmented, Globals, Locale, Willow, WillowDark } from "@svar-ui/vue-core";
import "@svar-ui/vue-core/style.css";

const app = createApp(Index, {
	publicName: "Export Popup",
	productTag: "export-popup",
	productLink: "export-popup",
	skins: [
		{ id: "willow", label: "Willow", component: Willow },
		{ id: "willow-dark", label: "Dark", component: WillowDark },
	],
	Button,
	Segmented,
	Globals,
	Locale,
});

app.use(router);
app.mount("#app");