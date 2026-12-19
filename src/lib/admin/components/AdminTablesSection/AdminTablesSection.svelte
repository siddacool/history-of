<script lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import AdminPointsTable from '#lib/admin/components/AdminPointsTable/AdminPointsTable.svelte';
  import AdminErasTable from '#lib/admin/components/AdminErasTable/AdminErasTable.svelte';

  interface Props {
    activeTab: 'points' | 'eras';
    filteredPoints: PointEvent[];
    filteredEras: EraEvent[];
    pointEvents: PointEvent[];
    eras: EraEvent[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pointsVirtualizer: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    erasVirtualizer: any;
    pointsScrollEl: HTMLDivElement | null;
    erasScrollEl: HTMLDivElement | null;
    selectedPointIds: string[];
    selectedEraIds: string[];
    sortMark: (key: string) => 'asc' | 'desc' | '';
    toggleSort: (key: string) => void;
    changeStatePoint: (point: PointEvent) => 'new' | 'edited' | null;
    changeStateEra: (era: EraEvent) => 'new' | 'edited' | null;
    fmtDate: (iso: string | undefined) => string;
    fmtDateTime: (iso: string | undefined) => string;
    onEditPoint: (id: string) => void;
    onEditEra: (id: string) => void;
    onDeletePoint: (id: string) => void;
    onDeleteEra: (id: string) => void;
    onTogglePoint: (id: string, checked: boolean) => void;
    onToggleEra: (id: string, checked: boolean) => void;
    onToggleAllPoints: (checked: boolean) => void;
    onToggleAllEras: (checked: boolean) => void;
    onRenamePoint: (id: string, title: string) => void;
    onRenameEra: (id: string, title: string) => void;
    onTogglePointImportant: (id: string) => void;
    onToggleEraImportant: (id: string) => void;
    onTogglePointBookmarked: (id: string) => void;
    onToggleEraBookmarked: (id: string) => void;
    onDuplicatePoint: (point: PointEvent) => void;
    onDuplicateEra: (era: EraEvent) => void;
    appBase: string;
  }

  let {
    activeTab,
    filteredPoints,
    filteredEras,
    pointEvents,
    eras,
    pointsVirtualizer,
    erasVirtualizer,
    pointsScrollEl = $bindable(),
    erasScrollEl = $bindable(),
    selectedPointIds,
    selectedEraIds,
    sortMark,
    toggleSort,
    changeStatePoint,
    changeStateEra,
    fmtDate,
    fmtDateTime,
    onEditPoint,
    onEditEra,
    onDeletePoint,
    onDeleteEra,
    onTogglePoint,
    onToggleEra,
    onToggleAllPoints,
    onToggleAllEras,
    onRenamePoint,
    onRenameEra,
    onTogglePointImportant,
    onToggleEraImportant,
    onTogglePointBookmarked,
    onToggleEraBookmarked,
    onDuplicatePoint,
    onDuplicateEra,
    appBase,
  }: Props = $props();
</script>

<div class="admin-workspace">
  <div class="admin-workspace__list">
    {#if activeTab === 'points'}
      <AdminPointsTable
        points={filteredPoints}
        virtualizer={pointsVirtualizer}
        bind:scrollEl={pointsScrollEl}
        selectedIds={selectedPointIds}
        {sortMark}
        {toggleSort}
        changeState={changeStatePoint}
        {fmtDate}
        {fmtDateTime}
        onEdit={(point) => onEditPoint(point.id)}
        onDelete={onDeletePoint}
        onToggle={onTogglePoint}
        onToggleAll={onToggleAllPoints}
        onRename={onRenamePoint}
        onToggleImportant={onTogglePointImportant}
        onToggleBookmarked={onTogglePointBookmarked}
        onDuplicate={onDuplicatePoint}
        totalCount={pointEvents.length}
        editHref={(id) => appBase + '/admin/events/' + id}
      />
    {:else}
      <AdminErasTable
        eras={filteredEras}
        virtualizer={erasVirtualizer}
        bind:scrollEl={erasScrollEl}
        selectedIds={selectedEraIds}
        {sortMark}
        {toggleSort}
        changeState={changeStateEra}
        {fmtDate}
        {fmtDateTime}
        onEdit={(era) => onEditEra(era.id)}
        onDelete={onDeleteEra}
        onToggle={onToggleEra}
        onToggleAll={onToggleAllEras}
        onRename={onRenameEra}
        onToggleImportant={onToggleEraImportant}
        onToggleBookmarked={onToggleEraBookmarked}
        onDuplicate={onDuplicateEra}
        totalCount={eras.length}
        editHref={(id) => appBase + '/admin/eras/' + id}
      />
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-workspace {
      min-width: 0;
    }
    .admin-workspace__list {
      min-width: 0;
    }
  }
</style>
