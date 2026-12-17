<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import SiteBackground from './components/SiteBackground.vue'
import AppHeader from './components/AppHeader.vue'
import HeroSection from './components/HeroSection.vue'
import StatusSection from './components/StatusSection.vue'
import FeatureSection from './components/FeatureSection.vue'
import ContentTabs from './components/ContentTabs.vue'
import FaqSection from './components/FaqSection.vue'
import ContributeSection from './components/ContributeSection.vue'
import AppFooter from './components/AppFooter.vue'
import { coreInfo, en, pt, status } from './content'
import type { Lang, TabId } from './content/types'

interface Props {
  initialLang?: Lang
}

const props = withDefaults(defineProps<Props>(), { initialLang: 'en' })

const LICENSE = 'GPL-3.0-or-later'
const STORAGE_KEY = 'blackwall.lang'

function storedLang(): Lang | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'pt' || value === 'en' ? value : null
  } catch {
    return null
  }
}

const lang = ref<Lang>(props.initialLang)
const activeTab = ref<TabId>('simple')

const data = computed(() => (lang.value === 'pt' ? pt : en))
const ui = computed(() => data.value.ui)

watch(
  lang,
  (value) => {
    document.documentElement.lang = value === 'pt' ? 'pt-PT' : 'en'
    document.title = data.value.documentTitle
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      /* storage can be blocked; the page still works */
    }
  },
  { immediate: true },
)

// A stored preference wins, but English stays the default for new visitors.
const preferred = storedLang()
if (preferred) lang.value = preferred

function setLang(value: Lang) {
  lang.value = value
}

function selectTab(tab: TabId) {
  activeTab.value = tab
}
</script>

<template>
  <SiteBackground />
  <div id="top">
    <a class="skip-link" href="#status">{{ ui.skipTo }}</a>

    <AppHeader
      :ui="ui"
      :lang="lang"
      @select-lang="setLang"
    />

    <main>
      <HeroSection :ui="ui" :status="status" @select-tab="selectTab" />
      <StatusSection :ui="ui" :status="status" :core-info="coreInfo" :lang="lang" />
      <FeatureSection :ui="ui" :features="data.features" />
      <ContentTabs v-model:active-tab="activeTab" :ui="ui" :data="data" />
      <FaqSection :ui="ui" :items="data.faq" />
      <ContributeSection :ui="ui" />
    </main>

    <AppFooter :ui="ui" :license="LICENSE" />
  </div>
</template>
