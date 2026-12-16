import { expect, test } from '@playwright/test';

test.describe('chakilam_os end-to-end integration', () => {
  test('boot sequence, desktop icons, terminal secrets, dock, and zero console errors', async ({
    page,
    isMobile,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');

    // BIOS boot sequence appears and skips cleanly
    const bootDialog = page.getByRole('dialog', { name: 'System boot sequence' });
    await expect(bootDialog).toBeVisible();
    await page.getByRole('button', { name: 'Skip to Console' }).click();
    await expect(bootDialog).toBeHidden();

    // Massive monospace hero headline & 4 stats visible
    await expect(
      page.getByRole('heading', { name: /i build systems that agree on state/i }),
    ).toBeVisible();

    // Terminal interaction + sudo hire abhinav secret
    const termInput = page.locator('#hero-term-in');
    await termInput.fill('sudo hire abhinav');
    await termInput.press('Enter');
    const offerModal = page.getByRole('dialog', { name: 'Offer accepted easter egg' });
    await expect(offerModal).toBeVisible();
    await offerModal.getByRole('button', { name: 'close' }).click();
    await expect(offerModal).toBeHidden();

    // Desktop-only icons & sticky note
    if (!isMobile) {
      await page.getByRole('button', { name: /\[ \] sleep/i }).click();
      await page.getByRole('button', { name: /do_not_open\.exe/i }).click();
      const panic = page.getByRole('alertdialog', { name: 'Kernel panic easter egg' });
      await expect(panic).toBeVisible();
      await panic.click();
      await expect(panic).toBeHidden();
    }

    // Dock navigation updates URL and aria-current
    const dock = page.getByRole('navigation', { name: 'Subsystems' });
    await dock.getByRole('link', { name: 'Tx Sandbox' }).click();
    await expect(page).toHaveURL(/\/transactions$/);
    await expect(dock.getByRole('link', { name: 'Tx Sandbox' })).toHaveAttribute('aria-current', 'page');

    // Command palette switches to PBFT
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command Palette' });
    await expect(palette).toBeVisible();
    await page.getByPlaceholder(/Jump to world/i).fill('pbft');
    await page.keyboard.press('Enter');
    await expect(palette).toBeHidden();
    await expect(page.getByRole('button', { name: /PBFT \(7 Replicas\)/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Plain Spec Mode works
    await page.getByRole('button', { name: 'Plain Spec' }).click();
    await expect(page.getByRole('article', { name: 'Plain Spec Mode' })).toBeVisible();
    await page.getByRole('button', { name: 'Return to Interactive Console' }).click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('tx_sandbox.app runs ShardLedger WAL rollback, PBFT view change, and source viewer', async ({
    page,
  }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('chakilam_booted', '1'));
    await page.goto('/transactions');

    const sandbox = page.locator('#tx_sandbox');
    await expect(
      sandbox.getByRole('img', { name: /ShardLedger 9-node topology and active RPC packet arcs/i }),
    ).toBeVisible();

    await sandbox.getByRole('button', { name: 'Step' }).click();
    await expect(sandbox.getByText(/Acct 104: \$400/)).toBeVisible();

    await sandbox.getByRole('button', { name: /Toggle node n7 in c3/i }).click();
    await sandbox.getByRole('button', { name: /Toggle node n8 in c3/i }).click();
    await sandbox.getByRole('button', { name: 'Step' }).click();
    await expect(sandbox.getByText(/Aborted via WAL Rollback/i)).toBeVisible();
    await expect(sandbox.getByText(/Acct 104: \$500/)).toBeVisible();

    await sandbox.getByRole('button', { name: '2PC Java' }).click();
    const srcDialog = page.getByRole('dialog', { name: /Source code:/i });
    await expect(srcDialog).toBeVisible();
    await expect(srcDialog).toContainText('TwoPcPrepare');
    await page.keyboard.press('Escape');

    await sandbox.getByRole('button', { name: /PBFT \(7 Replicas\)/i }).click();
    await expect(
      sandbox.getByRole('img', { name: /PBFT 7-replica collector-star topology/i }),
    ).toBeVisible();
    await sandbox.getByRole('button', { name: 'Recorded SmallBank CSV' }).click();
    await expect(sandbox.getByText('SB_SEND_PAYMENT')).toBeVisible();

    await sandbox.getByRole('button', { name: 'Primary Equivocation' }).click();
    for (let i = 0; i < 5; i++) {
      await sandbox.getByRole('button', { name: 'Step' }).click();
    }
    await expect(sandbox.getByText(/Committed After View Change \(View 2\)/i)).toBeVisible();
  });

  test('notebook, badges, kernel, and tearable boarding pass work end-to-end', async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('chakilam_booted', '1'));
    await page.goto('/');

    // Notebook ID card flip
    const notebook = page.locator('#notebook');
    await notebook.getByRole('button', { name: /STONY BROOK/i }).click();
    await expect(notebook).toContainText('GRADUATE COURSEWORK');

    // Badges lanyard flip
    const badges = page.locator('#badges');
    await badges.getByRole('button', { name: /Amazon/i }).click();
    await expect(badges).toContainText('SageMaker + DynamoDB');

    // Kernel scheduler + SecArch
    const kernel = page.locator('#sched_scope');
    await kernel.getByRole('button', { name: 'fair-only', exact: true }).click();
    await kernel.getByRole('button', { name: 'Storage Node 1' }).click();
    await kernel.getByRole('button', { name: 'Storage Node 2' }).click();
    await expect(kernel).toContainText('availability lost (1/3 shares)');

    // Tearable boarding pass stub
    const bp = page.locator('#connect');
    await bp.getByRole('button', { name: /TEAR ME/i }).click();
    await expect(bp).toContainText('CLEARED ✓');
  });

  test('respects prefers-reduced-motion cleanly', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(page.getByRole('dialog', { name: 'System boot sequence' })).toBeHidden();
    await expect(page.getByText('static topology (reduced motion)')).toBeVisible();
  });
});
