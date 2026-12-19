<template>
  <div ref="$page" class="page">
    <header ref="$header" class="header-page">
      <router-link
        v-if="$route.path.indexOf('/') !== -1"
        class="back-link"
        to="/"
      >
        <s-icon name="bx:left-arrow-alt" />
      </router-link>

      <div class="header__content">
        <div class="flex-header">
          <div class="header-title-group">
            <h1 id="header-title">
              {{ displayTitle }}
            </h1>
            <p v-if="pageFrontmatter.description" class="header-description">
              {{ pageFrontmatter.description }}
            </p>
          </div>

          <ul ref="$titleul" class="interactive-links">
            <li :title="t.shell.share">
              <button :aria-label="t.shell.share">
                <s-icon name="bx:share-alt" />
                <ul class="options">
                  <li class="tw">
                    <a
                      target="_blank"
                      :href="`https://twitter.com/intent/tweet?url=https%3A%2F%2Fadoin.github.io%2Fsax-design-vue%2F&text=Sax+Design+Vue+${pageData.title}&hashtags=${pageData.title},vuejs,vuesax,sax-design-vue,frontend`"
                    >
                      <s-icon name="bxl:twitter" />
                    </a>
                  </li>
                  <li class="f">
                    <a
                      target="_blank"
                      :href="`https://www.facebook.com/sharer.php?u=https%3A%2F%2Fadoin.github.io%2Fsax-design-vue%2F`"
                    >
                      <s-icon name="bxl:facebook-square" />
                    </a>
                  </li>
                  <li class="in">
                    <a
                      target="_blank"
                      :href="`https://www.linkedin.com/shareArticle?mini=true&url=https%3A%2F%2Fadoin.github.io%2Fsax-design-vue%2F&title=Sax+Design+Vue&summary=Vue+3+component+library+based+on+Vuesax+3.x&source=SaxDesignVue`"
                    >
                      <s-icon name="bxl:linkedin-square" />
                    </a>
                  </li>
                  <li class="redit">
                    <a
                      target="_blank"
                      :href="`https://www.reddit.com/submit?url=https%3A%2F%2Fadoin.github.io%2Fsax-design-vue%2F&title=Sax+Design+Vue+Vue+3+component+library`"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                      >
                        <g>
                          <circle cx="9.67" cy="13" r="1.001" />
                          <path
                            d="M14.09 15.39C13.483 15.826 12.746 16.041 12 16c-.744.034-1.479-.189-2.081-.63-.099-.081-.242-.081-.342 0-.115.095-.132.265-.037.38.71.535 1.582.808 2.471.77.887.038 1.76-.234 2.47-.77v.04c.109-.107.111-.285.006-.396C14.377 15.284 14.2 15.282 14.09 15.39zM14.299 12.04c-.552 0-.999.448-.999 1.001 0 .552.447.999.999.999l-.008.039c.016.002.033 0 .051 0 .551-.021.979-.487.958-1.038C15.3 12.488 14.853 12.04 14.299 12.04z"
                          />
                          <path
                            d="M12,2C6.479,2,2,6.477,2,12c0,5.521,4.479,10,10,10s10-4.479,10-10C22,6.477,17.521,2,12,2z M17.86,13.33 c0.011,0.146,0.011,0.293,0,0.439c0,2.241-2.61,4.062-5.83,4.062c-3.221,0-5.83-1.82-5.83-4.062c-0.012-0.146-0.012-0.293,0-0.439 c-0.145-0.066-0.275-0.155-0.392-0.264c-0.587-0.553-0.614-1.477-0.063-2.063c0.552-0.588,1.477-0.616,2.063-0.063 c1.152-0.781,2.509-1.209,3.899-1.23L12.45,6.24c0-0.001,0-0.002,0-0.004C12.487,6.069,12.652,5.964,12.82,6l2.449,0.49 c0.16-0.275,0.441-0.458,0.758-0.492c0.55-0.059,1.042,0.338,1.102,0.888c0.059,0.549-0.338,1.042-0.889,1.101 c-0.548,0.059-1.041-0.338-1.102-0.887L13,6.65l-0.649,3.12c1.375,0.029,2.712,0.457,3.85,1.23 c0.259-0.248,0.599-0.393,0.957-0.406c0.807-0.029,1.483,0.6,1.512,1.406C18.679,12.562,18.363,13.08,17.86,13.33z"
                          />
                        </g>
                      </svg>
                    </a>
                  </li>
                </ul>
              </button>
            </li>
            <li class="divider" />
            <li :title="t.shell.packageNpm">
              <a
                target="_blank"
                href="https://www.npmjs.com/package/sax-design-vue"
              >
                <s-icon name="bx:package" />
              </a>
            </li>
            <li :title="t.shell.viewGithub">
              <a target="_blank" href="https://github.com/adoin/sax-design-vue">
                <s-icon name="bx:code-alt" />
              </a>
            </li>
            <li :title="t.shell.editPage">
              <a target="_blank" :href="editLink">
                <s-icon name="bx:edit" />
              </a>
            </li>
            <li :title="t.shell.reportBug">
              <a
                target="_blank"
                :href="`https://github.com/adoin/sax-design-vue/issues/new?title=[${pageData.title}] - Your Bug Name&amp;body=**Steps to Reproduce**%0A1. Do something%0A2. Do something else.%0A3. Do one last thing.%0A%0A**Expected**%0AThe ${pageData.title} should do this%0A%0A**Result**%0AThe ${pageData.title} does not do this%0A%0A**Testcase**%0A(fork this to get started)%0Ahttp://jsfiddle.net/exmple-bug/1/`"
              >
                <s-icon name="bx:bug" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </header>

    <SidebarRight />

    <slot name="top" />

    <transition name="fade">
      <Content
        :id="isComponentDocument ? 'examples' : undefined"
        class="content__default"
      />
    </transition>

    <Api />

    <footer class="page-edit">
      <div
        v-if="
          themeData.lastUpdated &&
          pageFrontmatter.lastUpdated !== false &&
          pageData.git?.updatedTime
        "
        class="last-updated"
      >
        <span class="prefix">{{ lastUpdatedText }}: </span>
        <span class="time">{{ lastUpdatedTime }}</span>
      </div>
    </footer>

    <div v-if="prev || next" class="page-nav">
      <p class="inner">
        <span v-if="prev" class="prev">
          <router-link :to="prev.link">
            <s-icon name="bx:chevron-left" />
            <span>
              {{ prev.title || prev.link }}
            </span>
          </router-link>
        </span>

        <span v-if="next" class="next">
          <router-link :to="next.link">
            <span>
              {{ next.title || next.link }}
            </span>
            <s-icon name="bx:chevron-right" />
          </router-link>
        </span>
      </p>
    </div>
    <slot name="bottom" />

    <s-backtop :visibility-height="300" :right="20" :bottom="20" />

    <InlineCodeCopy :target="$page" />

    <Footer />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  usePageData,
  usePageFrontmatter,
  useRouteLocale,
} from '@vuepress/client'
// @ts-ignore
import { useThemeData } from '@vuepress/plugin-theme-data/client'
import { ensureEndingSlash, ensureLeadingSlash } from '@vuepress/shared'
import { upperFirst } from 'lodash-unified'

import { componentNamesZh } from '../../app/component-categories'
import { endingSlashRE, normalize, outboundRE } from '../util'
import { useDocLocaleUi } from '../composables/docLocale'
import { restoreTypeScriptFenceHighlight } from '../util/restoreTypeScriptFenceHighlight'

import SidebarRight from './SidebarRight.vue'
import Api from './Api.vue'
import InlineCodeCopy from './InlineCodeCopy.vue'
import Footer from './Footer.vue'
import type { SaxDesignVueThemeOptions } from '../saxDesignVueTheme'
import type {
  ThemeNormalApiFrontmatter,
  ThemePageFrontmatter,
} from '../shared/frontmatter/normal'
import type { GitPluginPageData } from '@vuepress/plugin-git'
import type { SidebarConfigArray } from 'vuepress-vite'

const pageData = usePageData<ThemeNormalApiFrontmatter & GitPluginPageData>()
const themeData = useThemeData<SaxDesignVueThemeOptions>()
const pageFrontmatter = usePageFrontmatter<ThemePageFrontmatter>()
const routeLocale = useRouteLocale()
const { t } = useDocLocaleUi()

const isComponentDocument = computed(() =>
  pageData.value.path.includes('/components/'),
)

const displayTitle = computed(() => {
  const title = pageData.value.title.trim()

  if (
    routeLocale.value !== '/zh/' ||
    !pageData.value.path.startsWith('/zh/components/')
  )
    return title

  const componentName = Object.keys(componentNamesZh)
    .sort((a, b) => b.length - a.length)
    .find(
      (name) =>
        title.toLowerCase() === name.toLowerCase() ||
        title.toLowerCase().startsWith(`${name.toLowerCase()} `) ||
        title.toLowerCase().startsWith(`${name.toLowerCase()}（`),
    )

  return componentName
    ? `${componentName}（${componentNamesZh[componentName]}）`
    : title
})

const props = defineProps<{
  sidebarItems: SidebarConfigArray
}>()

const $page = ref<HTMLElement>()!
const $header = ref<HTMLElement>()!
const $titleul = ref<HTMLElement>()!
// Leave room for the fixed back-to-top control below long outlines.
const outlineBottomGap = 84
const createEditLink = ({
  repo,
  docsRepo,
  docsDir,
  docsBranch,
  path,
}: {
  repo: string
  docsRepo: string
  docsDir: string
  docsBranch: string
  path: string
}) => {
  const bitbucket = /bitbucket.org/
  if (bitbucket.test(repo)) {
    const base = outboundRE.test(docsRepo) ? docsRepo : repo
    return (
      `${base.replace(endingSlashRE, '')}/src` +
      `/${docsBranch}${
        docsDir ? `/${docsDir.replace(endingSlashRE, '')}` : ''
      }${path}?mode=edit&spa=0&at=${docsBranch}&fileviewer=file-view-default`
    )
  }

  const base = outboundRE.test(docsRepo)
    ? docsRepo
    : `https://github.com/${docsRepo}`

  return `${base.replace(endingSlashRE, '')}/edit/${docsBranch}${
    docsDir ? `/${docsDir.replace(endingSlashRE, '')}` : ''
  }${path}`
}

const resolvePage = (sidebar: SidebarConfigArray, offset: number) => {
  const sidebarFlatten = flattenSidebar(sidebar)

  const currentPath = ensureEndingSlash(
    ensureLeadingSlash(normalize(pageData.value.path)),
  ).toLocaleLowerCase()

  const indexCurrentSidebar = sidebarFlatten.findIndex(
    ({ link }) =>
      currentPath ===
      ensureEndingSlash(
        ensureLeadingSlash(normalize(link)),
      ).toLocaleLowerCase(),
  )

  if (indexCurrentSidebar !== -1)
    return sidebarFlatten[indexCurrentSidebar + offset]
  return null
}

const flattenSidebar = (
  list: SidebarConfigArray,
): { title: string; link: string }[] => {
  const res: { title: string; link: string }[] = []
  list.forEach((item) => {
    if (typeof item === 'string') {
      res.push({ title: item, link: item })
      return
    }
    if (item.link) {
      res.push({ title: item.text, link: item.link })
    }
    if ('children' in item) {
      res.push(...flattenSidebar(item.children))
    }
  })
  return res
}

const lastUpdatedText = computed(() => {
  const localeConfig = themeData.value.locales?.[routeLocale.value] as
    { lastUpdatedText?: string } | undefined
  return (
    localeConfig?.lastUpdatedText ||
    themeData.value.lastUpdatedText ||
    'Last Updated'
  )
})

const lastUpdatedTime = computed(() => {
  const updatedTime = pageData.value.git?.updatedTime
  if (updatedTime == null) return ''
  const date = new Date(updatedTime)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.toISOString().slice(0, 19).replace('T', ', ')} UTC`
})

const prev = computed(() => {
  const frontmatterPrev = pageFrontmatter.value.prev

  if (frontmatterPrev === false || !props.sidebarItems) return null

  return resolvePage(props.sidebarItems, -1)
})

const next = computed(() => {
  const frontmatterNext = pageFrontmatter.value.next
  const obj = {
    link: '/guide/',
    title: 'introduction',
  }
  if (frontmatterNext === false || !props.sidebarItems) return obj

  return resolvePage(props.sidebarItems, 1)
})

const editLink = computed(() => {
  const {
    repo,
    editLink,
    docsDir = '',
    docsBranch = 'main',
    docsRepo = repo,
  } = themeData.value

  let path = normalize(pageData.value.path)
  path = upperFirst(path)

  if (endingSlashRE.test(path)) {
    path += 'README.md'
  } else {
    path += '.md'
  }
  if (repo && docsRepo && editLink) {
    return createEditLink({
      repo,
      docsRepo,
      docsDir,
      docsBranch,
      path,
    })
  }
  return ''
})

const syncStickyLayout = () => {
  const headerIsFixed = window.innerWidth > 719 && window.pageYOffset > 76
  if ($header.value) {
    if (headerIsFixed) {
      $header.value.classList.add('fixed')
      $header.value.style.width = `${$page.value?.offsetWidth}px`
    } else {
      $header.value.style.width = `100%`
      $header.value.classList.remove('fixed')
    }
  }

  const sidebar = $page.value?.querySelector<HTMLElement>('.sidebar')
  if (!sidebar) return
  const headerBottom = $header.value?.getBoundingClientRect().bottom ?? 0
  const reachesHeader = sidebar.getBoundingClientRect().top <= headerBottom
  sidebar.classList.toggle(
    'fixed',
    headerIsFixed && (sidebar.classList.contains('fixed') || reachesHeader),
  )

  const sidebarTop = Math.max(sidebar.getBoundingClientRect().top, 0)
  const availableHeight = Math.max(
    window.innerHeight - sidebarTop - outlineBottomGap,
    0,
  )
  sidebar.style.setProperty(
    '--docs-outline-max-height',
    `${Math.floor(availableHeight)}px`,
  )
}

onMounted(() => {
  if ($page.value) restoreTypeScriptFenceHighlight($page.value)
  window.addEventListener('scroll', syncStickyLayout)
  window.addEventListener('resize', syncStickyLayout)
  syncStickyLayout()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', syncStickyLayout)
  window.removeEventListener('resize', syncStickyLayout)
})
</script>

<style lang="scss">
@use 'sass:color';
@use '../styles/use' as *;

.back-link {
  position: absolute;
  top: 0px;
  left: 0px;
  z-index: 600;
  margin: 15px;
  display: block;
  transition:
    background 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.25s ease;
  border-radius: 25px 10px 10px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  padding-top: 8px;
  padding-left: 8px;
  &:hover {
    background: -color('theme-layout');
    box-shadow: 0px 6px 10px -5px rgba(0, 0, 0, 0.1);
    transform: translate(0, -3px);
  }
  i {
    font-size: 1.4rem;
  }
}

@media (max-width: 1240px) {
  .back-link {
    display: none;
  }
}
.con-svg {
  position: absolute;
  top: 0px;
  left: 0px;
  overflow: hidden;
  width: 100%;
  height: 100%;
}
.header-page {
  width: 100%;
  position: absolute;
  background: -color('theme-bg2');
  height: auto;
  border-radius: 0px 0px 0px 30px;
  transition:
    background 0.25s ease,
    border-radius 0.25s ease;
  top: 0px;
  // overflow hidden
  &:before {
    position: absolute;
    top: -59px;
    left: 0px;
    content: '';
    background: -color('theme-bg2');
    width: 100%;
    height: 60px;
  }
  &.fixed {
    position: fixed;
    top: 57px;
    z-index: 1000;
    border-radius: 0px;
    background: -color('theme-bg');
    margin: 0px;
    .back-link {
      margin: 10px 15px;
    }
    .header__content {
      height: 58px;
      &:after {
        content: '';
        position: absolute;
        bottom: 0px;
        left: 50%;
        transform: translate(-50%);
        width: 110%;
        height: 100%;
        z-index: -1;
        box-shadow: 0px 25px 20px -25px rgba(0, 0, 0, 0.1);
      }
    }
  }

  table {
    margin: 0px;
    width: calc(100% - 20px);
    margin: 0px 10px;
    display: table;
    tr {
      width: 100%;
      border: 0px !important;
      th {
        font-size: 0.8rem;
        font-weight: normal;
        border: 0px !important;
        padding: 8px 0px;
      }
    }
  }

  .header__content {
    @include wrapper;

    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    height: 76px;
    padding-top: 0px;
    padding-bottom: 0px;
    // transition background .25s ease;
    background: transparent;
    padding: 0px 40px !important;

    &.con-table {
      height: auto !important;
    }

    .flex-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0;

      .header-title-group {
        display: flex;
        min-width: 0;
        align-items: center;
        gap: 16px;
      }
    }

    &:after {
      content: '';
      position: absolute;
      bottom: 0px;
      left: 50%;
      transform: translate(-50%);
      width: 0%;
      height: 100%;
      // background -color('theme-bg2');
      z-index: -1;
      box-shadow: 0px 0px 0px 0px rgba(0, 0, 0, 0.1);
      transition: all 0.25s ease;
    }
    h1 {
      flex-shrink: 0;
      font-size: 30px;
      line-height: 1.15;
      margin: 0px;
      padding: 0;
      font-weight: 600;
      white-space: nowrap;
    }

    .header-description {
      max-width: min(56vw, 640px);
      margin: 0;
      overflow: hidden;
      color: hsl(var(--sax-theme-color) / 0.6);
      font-size: 0.82rem;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .interactive-links {
      display: flex;
      align-items: center;
      justify-content: center;
      list-style: none;
      padding-bottom: 0;
      margin: 0px;
      .divider {
        position: relative;
        width: 1px;
        height: 25px;
        background: -color('theme-color');
        margin: 0px 10px;
      }
      li {
        button {
          border: 0px;
          padding: 0px;
          position: relative;
          background: transparent;
          padding: 0px;
          margin: 0px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.25s ease;
          color: -color('theme-color');
          &:hover {
            ul {
              opacity: 1;
              visibility: visible;
              transform: translate(0, calc(100% - 20px));
            }
          }
          ul {
            list-style: none;
            padding: 0px;
            bottom: 0px;
            position: absolute;
            transform: translate(0, calc(100% - 15px));
            background: -color('theme-layout');
            border-radius: 10px;
            opacity: 0;
            visibility: hidden;
            transition: all 0.25s ease;
            li {
              a {
                padding: 5px;
                opacity: 0.7;
                &:hover {
                  opacity: 1;
                }
              }
            }
          }
        }
        a {
          padding: 4px 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          margin: 0px 1px;
          transition: all 0.25s ease;
          &:hover {
            background: -color('theme-layout');
            transform: translate(0, -2px);
            box-shadow: 0px 5px 10px -5px rgba(0, 0, 0, 0.1);
          }
        }
      }
    }
    .interactive-links li box-icon,
    .interactive-links li svg {
      fill: -color('theme-color');
      max-width: 18px;
    }
  }
}

.page {
  display: block;
  margin-top: 57px;
  position: relative;
  margin-bottom: 0px;
  // Header is 76px tall. Keep one compact breathing gap before document content.
  padding-top: 84px !important;
  transition: all 0.25s ease;
  width: calc(100% - 260px);

  .sidebar {
    position: absolute;
    right: 0px !important;
    left: auto;
    top: 200px;
    bottom: auto;
    height: auto;
    width: auto;
    background: transparent;
    backdrop-filter: none;
    z-index: 800;
    // JS keeps this aligned to the sidebar's real viewport position. The
    // fallback prevents a flash of unbounded content before hydration.
    max-height: var(--docs-outline-max-height, calc(100dvh - 341px));
    overflow: visible;
    transition: 0s !important;
    & > svg {
      display: none;
    }
    & > .content-sidebar {
      & > .sidebar-links {
        & > li {
          margin-top: 0px !important;
        }
      }
    }
    .sidebar-links {
      padding-top: 0px !important;
    }
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
      display: none;
    }
    &::-webkit-scrollbar-thumb {
      background: #b8cbd2;
      border-radius: 5px;
      &:hover {
        background: #9ab5bf;
      }
    }
    &.fixed {
      position: fixed !important;
      // Sit immediately below the fixed document title bar: navbar (57px) +
      // compact header content (58px). This avoids overlapping the title.
      top: 115px !important;
      z-index: 1300 !important;
      max-height: var(--docs-outline-max-height, calc(100dvh - 199px));
    }
    .sidebar-sub-headers {
      display: block !important;
      margin-top: 20px;
      li {
        a {
          display: block !important;
          text-align: right;
          font-size: 0.8rem;
          padding: 3px;
          padding-right: 25px;
          opacity: 0.6;
          max-width: 200px;
          &:after {
            content: '';
            position: absolute;
            top: 50%;
            transform: translate(0, -50%);
            right: 25px;
            left: auto;
            width: 5px !important;
            background: -color('theme-color');
            height: 5px !important;
            transition: all 0.25s ease;
            border-radius: 10px;
            opacity: 0;
          }
          &.active {
            padding-right: 39px;
            opacity: 1;
            &:after {
              opacity: 1;
            }
          }
          &:hover {
            opacity: 1;
          }
        }
      }
    }
  }
  .content__default {
    @include wrapper;
    margin: 0 auto;
    padding-top: 0;

    // The global content rule reserves navbar space for ordinary pages. This
    // component layout already reserves space above, so do not add it twice.
    > *:first-child {
      margin-top: 0;
    }

    h1 {
      display: none !important;
    }
  }
}
.page .sidebar .sidebar-link,
.page .sidebar .sidebar-heading {
  display: none;
}

.page-edit {
  margin-top: 50px;
  font-size: 0.85rem;
  @include wrapper;
  padding-top: 1rem;
  padding-bottom: 1rem;
  overflow: auto;
  .edit-link {
    display: inline-block;
    a {
      color: color.adjust($textColor, $lightness: 25%);
      // color: -color('text-color'); // lighten 25%
      margin-right: 0.25rem;
    }
  }
  .last-updated {
    float: right;
    font-size: 0.85em;
    padding: 0px 10px;
    .prefix {
      padding-left: 10px;
      font-weight: 600;
      // color: color.adjust($textColor, $lightness: 25%);
    }
    .time {
      padding-left: 10px;
      font-weight: 400;
      // color #aaa;
      opacity: 0.8;
    }
  }
}

.page-nav {
  @include wrapper;

  padding-top: 1rem;
  padding-bottom: 0;
  position: relative;
  box-icon {
    max-width: 18px;
    max-height: 18px;
    margin: 0px 5px;
  }
  span {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 5px 10px;
    padding-left: 5px;
    border-radius: 12px;
    transition: all 0.25s ease;
    &:hover {
      background: -color('theme-layout');
      transform: translate(0px);
    }
  }
  .inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 2rem;
    margin-top: 0;
    padding-top: 1rem;
    overflow: hidden;
    a {
      display: flex;
      align-items: center;
      justify-content: space-between;
      span {
        display: block;
        padding: 0px;
      }
    }
  }
  .prev {
    & ~ .next {
      float: right;
      padding-right: 5px;
      padding-left: 10px;
    }
  }
}

@media (max-width: 1300px) {
  .page .sidebar {
    display: none !important;
  }
}
@media (max-width: $MQMobile) {
  .header-description {
    display: none;
  }

  .page-edit {
    .edit-link {
      margin-bottom: 0.5rem;
    }
    .last-updated {
      font-size: 0.8em;
      float: none;
      text-align: left;
    }
  }
}
@media (max-width: 600px) {
  .page-nav {
    .inner {
      flex-wrap: wrap;
      align-items: stretch;
      gap: 12px;

      > .prev,
      > .next {
        flex: 1 1 140px;
        min-width: 0;
        padding: 0;
      }

      > .next {
        margin-left: auto;
      }

      a {
        width: 100%;
        min-height: 44px;
        gap: 8px;
        padding: 10px 12px;
        border: 0;
        border-radius: 12px;
        background: hsl(var(--sax-theme-layout));
        font-size: 0.9rem;
        line-height: 1.5;
      }

      a > .s-icon {
        flex-shrink: 0;
        padding: 0;
      }
    }
  }
}
@media (max-width: 719px) {
  .page {
    padding-top: 0 !important;
    .content__default {
      padding: 10px;
    }
  }
  .page .header-page {
    position: relative;
    top: auto;
    border-radius: 0;
    &::before {
      display: none;
    }
    .header__content {
      padding: 16px 16px 8px !important;
      height: auto;
      .flex-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        h1 {
          min-width: 0;
          flex-shrink: 1;
          font-size: 1.35rem;
          white-space: normal;
          overflow-wrap: anywhere;
        }
        .header-title-group {
          max-width: 100%;
        }
      }
      .interactive-links {
        padding: 0;
        gap: 4px;
        > li > a,
        > li > button {
          width: 40px;
          height: 40px;
        }
        .options {
          z-index: 1;
        }
      }
    }
    table {
      display: none !important;
    }
  }
}
@media (max-width: 600px) {
  .page {
    & ~ .carbon-ads {
      background: transparent;
      #carbonads {
        background: transparent;
        border-radius: 0px;
        margin-top: 0px;
        img {
          border-radius: 0px 0px 10px 10px !important;
        }
      }
    }
  }
}
</style>
