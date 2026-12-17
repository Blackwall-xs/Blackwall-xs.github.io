<script setup lang="ts">
import type { UiStrings } from '../content/types'

defineProps<{
  ui: UiStrings
  license: string
}>()

const SITE_REPO = 'https://github.com/Blackwall-xs/Blackwall-xs.github.io'
const DISCORD = 'https://discord.gg/eeuYhcP3av'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="brand-block">
        <p class="wordmark">Blackwall</p>
        <p class="tagline">{{ ui.footer.tagline }}</p>
        <p class="blurb">{{ ui.footer.blurb }}</p>
        <a class="top-link mono" href="#top">↑ {{ ui.footer.backToTop }}</a>
      </div>

      <div class="bottom">
        <p class="muted">© {{ year }} Blackwall · {{ license }}</p>

        <ul class="bottom-links" role="list">
          <li>
            <a
              class="icon-link icon-link--discord"
              :href="DISCORD"
              target="_blank"
              rel="noreferrer noopener"
              :aria-label="ui.a11y.discord"
            >
              <span class="icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path
                    d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span class="icon-label">{{ ui.footer.discord }}</span>
            </a>
          </li>
          <li>
            <a
              class="icon-link icon-link--site"
              :href="SITE_REPO"
              target="_blank"
              rel="noreferrer noopener"
              :aria-label="ui.footer.siteRepo"
            >
              <span class="icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18" />
                  <path d="M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9z" />
                </svg>
              </span>
              <span class="icon-label">{{ ui.footer.siteRepo }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  padding: 4.5rem 0 3.4rem;
  background: linear-gradient(180deg, transparent, rgba(18, 18, 18, 0.8));
}

.site-footer::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: linear-gradient(90deg, var(--signal-cyan), var(--signal-violet), var(--faint));
  opacity: 0.7;
}

.brand-block {
  max-width: 64ch;
  padding-bottom: 2.4rem;
  border-bottom: 1px solid var(--border);
}

.wordmark {
  font-family: var(--display);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 0.95rem;
  text-shadow: 0 0 16px rgba(229, 9, 20, 0.3);
}

.tagline {
  font-family: var(--mono);
  font-size: 0.74rem;
  color: var(--faint);
  margin-top: 0.4rem;
}

.blurb {
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.65;
  margin-top: 0.9rem;
  max-width: 46ch;
}

.top-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  margin-top: 1.1rem;
  padding: 0.3rem 0.75rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-pill);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  color: var(--faint);
}

.top-link:hover {
  border-color: var(--border-strong);
  color: var(--text);
  text-decoration: none;
}

.muted {
  color: var(--faint);
  font-size: 0.8rem;
  line-height: 1.6;
  margin: 0;
}

.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.9rem;
  padding-top: 1.25rem;
}

.bottom-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.bottom-links li {
  margin: 0;
}

/* Two icon chips replace the old text list: the Discord and the site repository
   are the only outbound links in the footer, so they carry the colour. */
.icon-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.75rem;
  padding: 0.32rem 0.8rem 0.32rem 0.6rem;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-pill);
  background: rgba(18, 18, 18, 0.8);
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  transition:
    color 0.05s steps(1),
    border-color 0.05s steps(1),
    background 0.05s steps(1);
}

.icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: var(--radius-pill);
  flex: none;
}

.icon svg {
  width: 0.95rem;
  height: 0.95rem;
  color: inherit;
}

.icon-link--discord .icon {
  color: var(--signal-cyan);
  background: color-mix(in srgb, var(--signal-cyan) 14%, transparent);
  box-shadow: 0 0 12px color-mix(in srgb, var(--signal-cyan) 32%, transparent);
}

.icon-link--site .icon {
  color: var(--signal-violet);
  background: color-mix(in srgb, var(--signal-violet) 16%, transparent);
  box-shadow: 0 0 12px color-mix(in srgb, var(--signal-violet) 32%, transparent);
}

.icon-link:hover {
  color: var(--text);
  border-color: var(--border-strong);
  background: rgba(30, 30, 30, 0.85);
  text-decoration: none;
}

.icon-link--discord:hover {
  border-color: color-mix(in srgb, var(--signal-cyan) 60%, var(--border-strong));
}

.icon-link--site:hover {
  border-color: color-mix(in srgb, var(--signal-violet) 60%, var(--border-strong));
}

@media (max-width: 520px) {
  .icon-label {
    display: none;
  }
  .icon-link {
    padding: 0.3rem 0.5rem;
    min-height: 2.75rem;
    min-width: 2.75rem;
    justify-content: center;
  }
}
</style>
