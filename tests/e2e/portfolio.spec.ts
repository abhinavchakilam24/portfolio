import { expect, test } from '@playwright/test';

test.describe('chakilam_os systems integration', () => {
  test('boot, dynamic browser tab icon, terminal dmesg, resume PDF, and zero console errors', async ({
    page,
    isMobile,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');

    // BIOS boot sequence
    const bootDialog = page.getByRole('dialog', { name: 'System boot sequence' });
    await expect(bootDialog).toBeVisible();
    await page.getByRole('button', { name: 'Skip to Console' }).click();
    await expect(bootDialog).toBeHidden();

    // Dynamic favicon present
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /data:image\/svg\+xml/);

    // Terminal dmesg & sudo hire abhinav
    const termInput = page.locator('#hero-term-in');
    await termInput.fill('dmesg');
    await termInput.press('Enter');
    await expect(page.locator('.term-out')).toContainText('sched_ext: bwb_policy attached');

    await termInput.fill('sudo hire abhinav');
    await termInput.press('Enter');
    const offerModal = page.getByRole('dialog', { name: 'Offer accepted easter egg' });
    await expect(offerModal).toBeVisible();
    await offerModal.getByRole('button', { name: 'close' }).click();

    // Primary hero links visible on both desktop and mobile
    await expect(
      page.getByLabel('Primary links').getByRole('link', { name: /resume\.pdf/i }),
    ).toHaveAttribute('href', '/Abhinav_Chakilam_Resume.pdf');

    // Desktop icons: resume.pdf link + panic.sh kernel panic
    if (!isMobile) {
      await expect(page.locator('.desk-icons a', { hasText: 'resume.pdf' })).toHaveAttribute(
        'href',
        '/Abhinav_Chakilam_Resume.pdf',
      );
      await page.getByRole('button', { name: /panic\.sh/i }).click();
      const panic = page.getByRole('alertdialog', { name: 'Kernel panic easter egg' });
      await expect(panic).toBeVisible();
      await panic.click();
      await expect(panic).toBeHidden();
    }

    // Dock navigation updates URL, active aria-current, and browser tab title
    const dock = page.getByRole('navigation', { name: 'Subsystems' });
    await dock.getByRole('link', { name: 'Tx Sandbox' }).click();
    await expect(page).toHaveURL(/\/transactions$/);
    await expect(page).toHaveTitle(/tx_sandbox\.ko/);

    // Browser Back/Forward restores subsystem route cleanly
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle(/tty0\.sys/);
    await page.goForward();
    await expect(page).toHaveURL(/\/transactions$/);

    // Command palette jumps to PBFT
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command Palette' });
    await expect(palette).toBeVisible();
    await page.getByPlaceholder(/Jump to world/i).fill('pbft');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /PBFT \(7 Replicas\)/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Plain Spec Mode + Original Résumé PDF link
    await page.getByRole('banner').getByRole('button', { name: 'Plain Spec' }).click();
    await expect(page.getByRole('article', { name: 'Plain Spec Mode' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Original Résumé PDF' })).toHaveAttribute(
      'href',
      '/Abhinav_Chakilam_Resume.pdf',
    );
    await page.getByRole('button', { name: 'Return to Interactive Console' }).click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test('tx_sandbox.ko runs ShardLedger WAL rollback, PBFT view change, and GitHub proof links', async ({
    page,
  }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('chakilam_booted', '1'));
    await page.goto('/transactions');

    const sandbox = page.locator('#tx_sandbox');
    await expect(
      sandbox.getByRole('link', { name: /github\/2pc-paxos-distributed-transaction-processing/i }),
    ).toBeVisible();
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
      sandbox.getByRole('link', { name: /github\/byzantine-fault-tolerant-transaction-processing/i }),
    ).toBeVisible();
    await sandbox.getByRole('button', { name: 'Recorded SmallBank CSV' }).click();
    await expect(sandbox.getByText('SB_SEND_PAYMENT')).toBeVisible();

    await sandbox.getByRole('button', { name: 'Primary Equivocation' }).click();
    for (let i = 0; i < 5; i++) {
      await sandbox.getByRole('button', { name: 'Step' }).click();
    }
    await expect(sandbox.getByText(/Committed After View Change \(View 2\)/i)).toBeVisible();
  });

  test('dmesg_edu, prod_cluster tmux, sched_scope proof-of-work, and ssh_connect work end-to-end', async ({
    page,
    request,
  }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('chakilam_booted', '1'));
    await page.goto('/');

    // Original resume PDF is served cleanly (HTTP 200, PDF bytes)
    const pdfResp = await request.get('/Abhinav_Chakilam_Resume.pdf');
    expect(pdfResp.status()).toBe(200);
    expect(pdfResp.headers()['content-type']).toContain('application/pdf');

    // dmesg_edu.log SBU spec card flip
    const edu = page.locator('#notebook');
    await edu.getByRole('button', { name: /STONY BROOK UNIVERSITY/i }).click();
    await expect(edu).toContainText('/PROC/COURSEWORK');

    // prod_cluster.tty tmux pane flow/impact toggle
    const prod = page.locator('#badges');
    await prod.getByRole('button', { name: /Software Development Engineer Intern/i }).click();
    await expect(prod).toContainText('SageMaker + DynamoDB near-real-time');

    // sched_scope.ko + GitHub Proof of Work
    const kernel = page.locator('#sched_scope');
    await kernel.getByRole('button', { name: 'fair-only', exact: true }).click();
    await kernel.getByRole('button', { name: 'Storage Node 1' }).click();
    await kernel.getByRole('button', { name: 'Storage Node 2' }).click();
    await expect(kernel).toContainText('availability lost (1/3 shares)');
    await expect(kernel.getByLabel('GitHub Proof of Work')).toContainText('bounded-wakeup-scheduler');

    // ssh_connect.sh handshake & original resume link
    const ssh = page.locator('#connect');
    await expect(ssh.getByRole('link', { name: 'Original Résumé PDF' })).toHaveAttribute(
      'href',
      '/Abhinav_Chakilam_Resume.pdf',
    );
    await ssh.getByRole('button', { name: /PING HANDSHAKE/i }).click();
    await expect(ssh).toContainText('VERIFIED ✓');
  });

  test('respects prefers-reduced-motion cleanly', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(page.getByRole('dialog', { name: 'System boot sequence' })).toBeHidden();
    await expect(page.getByText('static topology (reduced motion)')).toBeVisible();
  });
});
