<script lang="ts">
  interface Props {
    issues: string[];
    onFocusIssue: (issue: string) => void;
  }

  let { issues, onFocusIssue }: Props = $props();
</script>

{#if issues.length > 0}
  <div class="admin-page__issues" role="alert">
    <strong>Validation issues:</strong>
    <ul>
      {#each issues as issue, i (i)}
        <li>
          <button type="button" class="admin-page__issue-btn" onclick={() => onFocusIssue(issue)}>
            {issue}
          </button>
        </li>
      {/each}
    </ul>
  </div>
{/if}

<style lang="scss">
  @layer components {
    .admin-page__issues {
      margin-top: 10px;
      padding: 10px 12px;
      border: 1px solid var(--color-danger-border, #f1caca);
      background: var(--color-danger-soft, #fff5f5);
      border-radius: var(--radius-md);
      color: var(--color-danger-text, #8a2f2f);
      font-size: var(--text-sm);
    }
    .admin-page__issues ul {
      margin: 6px 0 0;
      padding-left: 18px;
    }
    .admin-page__issue-btn {
      border: 0;
      background: none;
      padding: 0;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      text-decoration: underline;
    }
  }
</style>
