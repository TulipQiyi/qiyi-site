import type { CSSProperties } from 'react';
import { t } from '../../lib/core';
import type { Language } from '../../types';

const blade = 'M0-14C18-40 46-62 70-58 52-36 30-20 6-12Z';

export function MacStewardVisual({ language }: { language: Language }) {
  const profiles: [string, string, string, string][] = [
    ['system', 'auto', '0.05', t('fcSystemD', language)],
    ['library', '≤ 2830', '0.12', t('fcLibraryD', language)],
    ['quiet', '≤ 3600', '0.30', t('fcQuietD', language)],
    ['balanced', t('fcCurve', language), '0.5', t('fcBalancedD', language)],
    ['performance', t('fcCurve', language), '0.72', t('fcPerformanceD', language)],
    ['max', '6574', '1', t('fcMaxD', language)],
  ];
  const profileLabel: Record<string, string> = { system: 'fcSystem', library: 'fcLibrary', quiet: 'fcQuiet', balanced: 'fcBalanced', performance: 'fcPerformance', max: 'fcMax' };
  return (
    <div className="fc" data-tab="fan" data-done={t('fcCleanDone', language)} data-run={t('fcCleanRun', language)}>
      <div className="fc-tabs" role="tablist" aria-label={t('fcTabsAria', language)}>
        <button type="button" role="tab" data-tab="fan" aria-selected="true">{t('fcTabFan', language)}</button>
        <button type="button" role="tab" data-tab="proc" aria-selected="false">{t('fcTabProc', language)}</button>
        <button type="button" role="tab" data-tab="clean" aria-selected="false">{t('fcTabClean', language)}</button>
        <button type="button" role="tab" data-tab="finder" aria-selected="false">{t('fcTabFinder', language)}</button>
        <i className="fc-tab-ink" aria-hidden="true"></i>
      </div>
      <div className="fc-panes">
        <section className="fc-pane on" data-pane="fan" role="tabpanel" aria-label={t('fcTabFan', language)}>
          <div className="fc-stage">
            <svg className="fc-fan" viewBox="-100 -100 200 200" aria-hidden="true">
              <circle className="fc-ring" r="96" /><circle className="fc-ring fc-ring-inner" r="82" />
              <g className="fc-blades">
                {[0, 40, 80, 120, 160, 200, 240, 280, 320].map(angle => <path key={angle} d={blade} transform={angle ? `rotate(${angle})` : undefined} />)}
                <circle r="16" />
              </g>
            </svg>
            <div className="fc-readout"><strong className="fc-rpm">≤ 2830</strong><span className="fc-unit">RPM</span><p className="fc-desc" aria-live="polite">{t('fcLibraryD', language)}</p><code>steward set <span className="fc-cmd">library</span></code></div>
          </div>
          <div className="fc-meter" aria-hidden="true"><i></i><b></b></div>
          <div className="fc-profiles" role="group" aria-label={t('fcAria', language)}>
            {profiles.map(([profile, rpm, level, desc]) => (
              <button key={profile} type="button" data-profile={profile} data-rpm={rpm} data-level={level} data-desc={desc} aria-pressed={profile === 'library' ? 'true' : 'false'}>{t(profileLabel[profile], language)}</button>
            ))}
          </div>
        </section>
        <section className="fc-pane" data-pane="proc" role="tabpanel" aria-label={t('fcTabProc', language)} data-step="0">
          <p className="fc-pane-head">{t('fcProcHead', language)}</p>
          <ul className="fc-procs">
            <li className="fc-proc fc-leak">
              <span className="fc-proc-name">{t('fcProcLeakName', language)}</span>
              <svg className="fc-spark" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><path className="fc-spark-area" d="M0 32V27L120 27V32Z" /><path className="fc-spark-line" d="M0 27L120 27" /></svg>
              <strong className="fc-proc-value"><span className="fc-leak-gb">0.6</span> GB</strong>
              <span className="fc-flag"><b>{t('fcLeakTitle', language)}</b>{t('fcLeakDetail', language)}</span>
            </li>
            <li className="fc-proc fc-cpu">
              <span className="fc-proc-name">{t('fcProcCpuName', language)}</span>
              <span className="fc-bar" aria-hidden="true"><i></i></span>
              <strong className="fc-proc-value"><span className="fc-cpu-pct">92</span>%</strong>
              <span className="fc-flag"><b>{t('fcCpuTitle', language)}</b>{t('fcCpuDetail', language)}</span>
            </li>
            <li className="fc-proc fc-orphan">
              <span className="fc-proc-name">{t('fcProcOrphanName', language)}</span>
              <span className="fc-bar" aria-hidden="true"><i></i></span>
              <strong className="fc-proc-value">340 MB</strong>
              <span className="fc-flag"><b>{t('fcOrphanTitle', language)}</b>{t('fcOrphanDetail', language)}</span>
            </li>
            <li className="fc-proc fc-ok">
              <span className="fc-proc-name">{t('fcProcOkName', language)}</span>
              <span className="fc-bar" aria-hidden="true"><i></i></span>
              <strong className="fc-proc-value">210 MB</strong>
            </li>
          </ul>
          <p className="fc-note">{t('fcProcNote', language)}</p>
        </section>
        <section className="fc-pane" data-pane="clean" role="tabpanel" aria-label={t('fcTabClean', language)} data-step="0">
          <div className="fc-clean">
            <div className="fc-windows" aria-hidden="true">
              {[0, 1, 2, 3].map(index => <span className="fc-win" style={{ '--w': index } as CSSProperties} key={index}><i></i><b>{t(`fcWin${index + 1}`, language)}</b></span>)}
              <span className="fc-cleared">{t('fcClosedWins', language)}</span>
            </div>
            <ul className="fc-checks">
              <li><i className="fc-tick" aria-hidden="true"></i><span>{t('fcCleanFinder', language)}<small>{t('fcCleanFinderD', language)}</small></span></li>
              <li><i className="fc-tick" aria-hidden="true"></i><span>{t('fcCleanApps', language)}<small>{t('fcCleanAppsD', language)}</small></span></li>
              <li><i className="fc-tick" aria-hidden="true"></i><span>{t('fcCleanOrphans', language)}<small>{t('fcCleanOrphansD', language)}</small></span></li>
            </ul>
          </div>
          <div className="fc-clean-foot"><span className="fc-memline">{t('fcMemUsed', language)} <strong><span className="fc-mem">21.4</span> GB</strong></span><button className="fc-clean-run" type="button">{t('fcCleanRun', language)}</button></div>
        </section>
        <section className="fc-pane" data-pane="finder" role="tabpanel" aria-label={t('fcTabFinder', language)} data-scene="img" data-step="0" data-made="">
          <div className="fc-fw" aria-hidden="true">
            <div className="fc-fw-bar"><b>{t('fcFwTitle', language)}</b></div>
            <div className="fc-fw-body">
              <span className="fc-file fc-f-img"><i></i><b>cover.heic</b></span>
              <span className="fc-file fc-f-zip"><i></i><b>{t('fcFileZip', language)}</b></span>
              <span className="fc-file fc-f-dir"><i></i><b>src</b></span>
              <span className="fc-file fc-f-webp"><i></i><b>cover.webp</b></span>
              <span className="fc-file fc-f-doc"><i></i><b>{t('fcFileDoc', language)}</b></span>
            </div>
            <div className="fc-ctx" data-for="img">
              <span>{t('fcMOpen', language)}</span><span className="fc-hot">{t('fcMConvert', language)}</span><span>{t('fcMMore', language)}</span><span>{t('fcMMove', language)}</span>
              <div className="fc-sub"><span>JPEG</span><span>PNG</span><span>HEIC</span><span className="fc-pick">WebP</span><span>ICNS</span><span>AppIcon</span></div>
            </div>
            <div className="fc-ctx" data-for="bg">
              <span className="fc-hot">{t('fcMNew', language)}</span><span>{t('fcMOpen', language)}</span><span>{t('fcMMore', language)}</span>
              <div className="fc-sub"><span>Markdown</span><span className="fc-pick">{t('fcMWord', language)}</span><span>{t('fcMExcel', language)}</span><span>Python</span></div>
            </div>
            <i className="fc-cursor"></i>
            <span className="fc-hud" data-for="img">{t('fcHudWebp', language)}</span>
            <span className="fc-hud" data-for="bg">{t('fcHudDoc', language)}</span>
          </div>
          <ul className="fc-fg">
            <li><b>{t('fcFgNew', language)}</b><small>{t('fcFgNewD', language)}</small></li>
            <li><b>{t('fcFgOpen', language)}</b><small>{t('fcFgOpenD', language)}</small></li>
            <li><b>{t('fcFgImg', language)}</b><small>{t('fcFgImgD', language)}</small></li>
            <li><b>{t('fcFgTools', language)}</b><small>{t('fcFgToolsD', language)}</small></li>
          </ul>
          <p className="fc-note">{t('fcFinderNote', language)}</p>
        </section>
      </div>
    </div>
  );
}
