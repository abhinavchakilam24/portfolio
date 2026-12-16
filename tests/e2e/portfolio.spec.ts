import { expect, test } from '@playwright/test';

test.describe('chakilam.sys end-to-end integration', () => {
  test('boot sequence, dual-layer navigation, and zero console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');

    // Boot overlay appears on first visit and can be skipped
    const bootDialog = page.getByRole('dialog', { name: 'System boot sequence' });
    await expect(bootDialog).toBeVisible();
    await page.getByRole('button', { name: 'Skip to Console' }).click();
    await expect(bootDialog).toBeHidden();

    // Hero content & key links visible
    await expect(
      page.getByRole('heading', { name: 'Building reliable systems, from the kernel to the cluster.' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'GitHub' }).first()).toHaveAttribute(
      'href',
      'https://github.com/abhinavchakilam24',
    );

    // Dock navigation updates URL and active aria-current
    const dock = page.getByRole('navigation', { name: 'Subsystems' });
    await dock.getByRole('link', { name: /Tx Sandbox/i }).click();
    await expect(page).toHaveURL(/\/transactions$/);
    await expect(dock.getByRole('link', { name: /Tx Sandbox/i })).toHaveAttribute('aria-current', 'page');

    // Command palette (Control+K / Meta+K) opens with 0ms and switches to PBFT
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command Palette' });
    await expect(palette).toBeVisible();
    await page.getByPlaceholder(/Jump to subsystem/i).fill('pbft');
    await page.keyboard.press('Enter');
    await expect(palette).toBeHidden();
    await expect(page.getByRole('button', { name: /PBFT \(7 Replicas\)/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Plain Spec Mode toggles clean linear document & returns smoothly
    await page.getByRole('button', { name: 'Plain Spec' }).click();
    await expect(page.getByRole('article', { name: 'Plain Spec Mode' })).toBeVisible();
    await expect(page.getByText('AWS Certified Solutions Architect – Associate')).toBeVisible();
    await page.getByRole('button', { name: 'Return to Interactive Console' }).click();

    // Zero horizontal overflow on active viewport
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('tx_sandbox.sys executes ShardLedger WAL rollback and PBFT view change', async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('chakilam_booted', '1'));
    await page.goto('/transactions');

    // 1. ShardLedger: topology SVG & step 1 prepares + debits 104 -> $400
    const sandbox = page.locator('#tx_sandbox');
    await expect(
      sandbox.getByRole('img', { name: /ShardLedger 9-node topology and active RPC packet arcs/i }),
    ).toBeVisible();
    await sandbox.getByRole('button', { name: 'Step' }).click();
    await expect(sandbox.getByText('Acct 104: $400')).toBeVisible();

    // Crash 2 nodes on participant shard c3 (n7, n8) -> triggers WAL rollback on next step
    await sandbox.getByRole('button', { name: /Toggle node n7 in c3/i }).click();
    await sandbox.getByRole('button', { name: /Toggle node n8 in c3/i }).click();
    await sandbox.getByRole('button', { name: 'Step' }).click();
    await expect(sandbox.getByText(/Aborted via WAL Rollback/i)).toBeVisible();
    await expect(sandbox.getByText('Acct 104: $500')).toBeVisible();

    // Runtime inspector command check
    await sandbox.getByRole('button', { name: 'verify' }).click();
    await expect(sandbox.locator('.inspector-output')).toContainText('c1: 3/3 alive · commitIndex CONSISTENT');

    // Inspect Java source modal
    await sandbox.getByRole('button', { name: '2PC Java' }).click();
    const srcDialog = page.getByRole('dialog', { name: /Source code:/i });
    await expect(srcDialog).toBeVisible();
    await expect(srcDialog).toContainText('TwoPcPrepare');
    await page.keyboard.press('Escape');
    await expect(srcDialog).toBeHidden();

    // 2. Switch to PBFT & trigger Primary Equivocation view change
    await sandbox.getByRole('button', { name: /PBFT \(7 Replicas\)/i }).click();
    await expect(
      sandbox.getByRole('img', { name: /PBFT 7-replica collector-star topology/i }),
    ).toBeVisible();
    await sandbox.getByText(/Recorded SmallBank CSV Latency/i).click();
    await expect(sandbox.getByText('SB_SEND_PAYMENT')).toBeVisible();
    await sandbox.getByRole('button', { name: 'Primary Equivocation' }).click();
    for (let i = 0; i < 5; i++) {
      await sandbox.getByRole('button', { name: 'Step' }).click();
    }
    await expect(sandbox.getByText(/Committed After View Change \(View 2\)/i)).toBeVisible();
    await sandbox.getByRole('button', { name: 'view', exact: true }).click();
    await expect(sandbox.locator('.inspector-output')).toContainText('NEW-VIEW(v=2, primary=n2');
  });

  test('sched_scope.ko, prod_ledger.log, and connect.sh CLI work end-to-end', async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('chakilam_booted', '1'));
    await page.goto('/');

    // BWB mode toggle updates policy explanation & SecArch integrity probe responds
    const sched = page.locator('#sched_scope');
    await sched.getByRole('button', { name: 'fair-only', exact: true }).click();
    await expect(sched.getByText(/Virtual-runtime baseline/i)).toBeVisible();
    await sched.getByRole('button', { name: 'bounded-override', exact: true }).click();

    await sched.getByRole('button', { name: /Storage Node 1/i }).click();
    await sched.getByRole('button', { name: /Storage Node 2/i }).click();
    await expect(sched.getByText(/Availability Lost \(1\/3 intact shares\)/i)).toBeVisible();

    // Production ledger contains verified Amazon & Broadridge records
    const prod = page.locator('#prod_ledger');
    await expect(prod).toContainText('Amazon — Software Development Engineer Intern');
    await expect(prod).toContainText('Broadridge — Associate Software Engineer');

    // Connect CLI runs commands and resolves output
    const cli = page.locator('#connect');
    const cliInput = cli.getByLabel('Terminal command input');
    await cliInput.fill('inspect shardledger');
    await cli.getByRole('button', { name: 'Run' }).click();
    await expect(cli).toContainText('Multi-Paxos per shard + 2PC across shards');

    // Window view source opens real TSX code
    await cli.getByRole('button', { name: 'view source' }).click();
    await expect(page.getByRole('dialog', { name: /Source code: connect\.sh/i })).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('respects prefers-reduced-motion and skips boot overlay cleanly', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(page.getByRole('dialog', { name: 'System boot sequence' })).toBeHidden();
    await expect(page.getByText('Static topology (reduced motion)')).toBeVisible();
  });
});
