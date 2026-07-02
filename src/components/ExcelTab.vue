<script setup lang="ts">
import { Checkbox, Segmented } from "@svar-ui/vue-core";
import { inject, ref, computed, onUnmounted } from "vue";
import type { ILocale } from "@svar-ui/lib-dom";

import type { ExportState } from "./types";

const s = defineModel<ExportState>("s", { required: true });

defineProps<{
	allowTimeline?: boolean;
}>();

const _ = inject<ILocale>("wx-i18n")!.getGroup("export-popup");

const modeOptions = computed(() => [
	{ id: "simple", label: _("Simple") },
	{ id: "timeline", label: _("Timeline") },
]);

const DRAG_THRESHOLD = 4;

const dragId = ref<string | null>(null);
const listEl = ref<HTMLDivElement>();
let dragClone: HTMLElement | null = null;
let dragOffsetY = 0;
let activePointer = -1;
let pending: {
	id: string;
	startX: number;
	startY: number;
	row: HTMLElement;
} | null = null;

function onPointerDown(id: string, e: PointerEvent) {
	if (e.button !== 0) return;

	pending = {
		id,
		startX: e.clientX,
		startY: e.clientY,
		row: e.currentTarget as HTMLElement,
	};
	activePointer = e.pointerId;

	window.addEventListener("pointermove", onPointerMove);
	window.addEventListener("pointerup", onPointerUp);
	window.addEventListener("pointercancel", onPointerUp);
}

function suppressNextClick() {
	const guard = (ev: MouseEvent) => {
		ev.preventDefault();
		ev.stopPropagation();
	};
	window.addEventListener("click", guard, { capture: true, once: true });
	setTimeout(() => {
		window.removeEventListener("click", guard, true);
	}, 0);
}

function beginDrag(e: PointerEvent) {
	if (!pending) return;
	const { id, row } = pending;
	const rect = row.getBoundingClientRect();
	dragOffsetY = e.clientY - rect.top;
	dragId.value = id;

	const clone = row.cloneNode(true) as HTMLElement;
	clone.style.position = "fixed";
	clone.style.top = `${rect.top}px`;
	clone.style.margin = "0";
	clone.style.pointerEvents = "none";
	clone.style.zIndex = "9999";
	clone.style.opacity = "1";
	clone.classList.remove("wx-dragging");
	clone.classList.add("wx-drag-ghost");
	document.body.appendChild(clone);
	dragClone = clone;
	pending = null;
}

function onPointerMove(e: PointerEvent) {
	if (e.pointerId !== activePointer) return;

	if (pending) {
		const dx = e.clientX - pending.startX;
		const dy = e.clientY - pending.startY;
		if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
		beginDrag(e);
	}

	if (!dragClone || !dragId.value || !listEl.value) return;

	const listRect = listEl.value.getBoundingClientRect();
	const cloneH = dragClone.offsetHeight;
	const rawTop = e.clientY - dragOffsetY;
	const clampedTop = Math.max(
		listRect.top,
		Math.min(listRect.bottom - cloneH, rawTop)
	);
	dragClone.style.left = `${listRect.left}px`;
	dragClone.style.width = `${listRect.width}px`;
	dragClone.style.top = `${clampedTop}px`;

	const fromIdx = s.value.columns.findIndex(c => c.id === dragId.value);
	if (fromIdx < 0) return;

	const rows = listEl.value.querySelectorAll<HTMLElement>(".wx-column-row");
	let targetIdx = fromIdx;
	for (const row of rows) {
		const id = row.dataset.id;
		if (!id || id === dragId.value) continue;
		const colIdx = s.value.columns.findIndex(c => c.id === id);
		if (colIdx < 0) continue;
		const rect = row.getBoundingClientRect();
		const center = rect.top + rect.height / 2;
		if (colIdx < fromIdx && e.clientY < center) {
			if (colIdx < targetIdx) targetIdx = colIdx;
		} else if (colIdx > fromIdx && e.clientY > center) {
			if (colIdx > targetIdx) targetIdx = colIdx;
		}
	}

	if (targetIdx !== fromIdx) {
		const next = s.value.columns.slice();
		const [moved] = next.splice(fromIdx, 1);
		next.splice(targetIdx, 0, moved);
		s.value.columns = next;
	}
}

function onPointerUp(e: PointerEvent) {
	if (e.pointerId !== activePointer) return;
	const wasDrag = dragId.value !== null;
	cleanup();
	if (wasDrag) suppressNextClick();
}

function cleanup() {
	if (dragClone) {
		dragClone.remove();
		dragClone = null;
	}
	dragId.value = null;
	pending = null;
	activePointer = -1;
	window.removeEventListener("pointermove", onPointerMove);
	window.removeEventListener("pointerup", onPointerUp);
	window.removeEventListener("pointercancel", onPointerUp);
}

onUnmounted(cleanup);

function toggleColumn(idx: number) {
	s.value.columns = s.value.columns.map((c, i) =>
		i === idx ? { ...c, on: !c.on } : c
	);
}
</script>

<template>
	<div v-if="allowTimeline" class="wx-field-block">
		<div class="wx-field-label">{{ _("Export mode") }}</div>
		<div>
			<Segmented
				:options="modeOptions"
				:value="s.excelVisual ? 'timeline' : 'simple'"
				:onchange="({ value }: { value: string }) => (s.excelVisual = value === 'timeline')"
			/>
			<div class="wx-hint-text">
				{{
					_(
						"Timeline maps task bars to coloured cells across date columns."
					)
				}}
			</div>
		</div>
	</div>

	<div class="wx-field-block">
		<div class="wx-field-label">{{ _("Columns") }}</div>
		<div>
			<div ref="listEl" class="wx-columns" role="list">
				<div
					v-for="(col, i) in s.columns"
					:key="col.id"
					class="wx-column-row"
					:class="{ 'wx-dragging': dragId === col.id, 'wx-off': !col.on }"
					:data-id="col.id"
					@pointerdown="e => onPointerDown(col.id, e)"
					role="listitem"
				>
					<span class="wx-drag-handle" aria-hidden="true">⋮⋮</span>
					<Checkbox
						:value="col.on"
						:onchange="() => toggleColumn(i)"
						:label="col.label"
					/>
				</div>
			</div>
			<div class="wx-hint-text">
				{{ _("Drag to reorder · click the checkbox to include") }}
			</div>
		</div>
	</div>
</template>

<style scoped>
.wx-columns {
	border: var(--wx-border);
	border-radius: var(--wx-border-radius);
	overflow: hidden;
}
.wx-column-row {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 6px 10px;
	border-top: var(--wx-border);
	background: var(--wx-background);
	cursor: grab;
	user-select: none;
	touch-action: none;
}
.wx-column-row:first-child {
	border-top: 0;
}
.wx-column-row.wx-off {
	background: var(--wx-background-alt);
	opacity: 0.65;
}
.wx-column-row.wx-dragging {
	opacity: 0;
}
:global(.wx-drag-ghost) {
	cursor: grabbing;
	border: var(--wx-border);
	border-radius: var(--wx-border-radius);
	box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}
.wx-drag-handle {
	color: var(--wx-color-font-alt);
	font-size: 14px;
	line-height: 1;
	letter-spacing: -1px;
}
</style>
