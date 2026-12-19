<template>
  <button
    ref="root$"
    :class="buttonClasses"
    :style="buttonStyles"
    :disabled="disabled || visualLoading"
    :aria-busy="visualLoading ? 'true' : undefined"
    @click="handleClick"
    @pointerdown="mouseDown"
  >
    <div :class="ns.e('content')">
      <span v-if="showSpinner" :class="ns.e('spinner')" aria-hidden="true" />
      <span
        v-else-if="$slots.prefix"
        :class="[
          ns.e('prefix'),
          inlineLoadingPlacement === 'prefix' && 't-icon-swap',
        ]"
        :data-state="
          inlineLoadingPlacement === 'prefix'
            ? inlineLoaderShown
              ? 'loading'
              : 'content'
            : undefined
        "
        @transitionend="handleInlineSwapTransitionEnd($event, 'prefix')"
      >
        <span
          v-if="inlineLoadingPlacement === 'prefix'"
          class="t-icon"
          data-icon="content"
          :aria-hidden="inlineLoaderShown ? 'true' : undefined"
        >
          <slot name="prefix" />
        </span>
        <slot v-else name="prefix" />
        <IconLoading
          v-if="inlineLoadingPlacement === 'prefix'"
          class="t-icon"
          data-icon="loading"
          :active="inlineLoaderActive"
          @restored="handleInlineLoaderRestored('prefix')"
        />
      </span>

      <slot v-if="!showSpinner || !props.icon" />

      <span
        v-if="$slots.suffix && (!showSpinner || !props.icon)"
        :class="[
          ns.e('suffix'),
          inlineLoadingPlacement === 'suffix' && 't-icon-swap',
        ]"
        :data-state="
          inlineLoadingPlacement === 'suffix'
            ? inlineLoaderShown
              ? 'loading'
              : 'content'
            : undefined
        "
        @transitionend="handleInlineSwapTransitionEnd($event, 'suffix')"
      >
        <span
          v-if="inlineLoadingPlacement === 'suffix'"
          class="t-icon"
          data-icon="content"
          :aria-hidden="inlineLoaderShown ? 'true' : undefined"
        >
          <slot name="suffix" />
        </span>
        <slot v-else name="suffix" />
        <IconLoading
          v-if="inlineLoadingPlacement === 'suffix'"
          class="t-icon"
          data-icon="loading"
          :active="inlineLoaderActive"
          @restored="handleInlineLoaderRestored('suffix')"
        />
      </span>
    </div>

    <div
      v-if="$slots.animate"
      :class="[ns.e('animate'), ns.em('animate', animationType)]"
    >
      <slot name="animate" />
    </div>

    <Transition :name="ns.b('loading')" appear>
      <div
        v-if="
          overlayLoaderShown ||
          (props.loading &&
            !showSpinner &&
            ($slots.loading ||
              props.loadingType !== 'default' ||
              (!$slots.prefix && !$slots.suffix)))
        "
        :class="ns.e('loading')"
      >
        <slot name="loading">
          <IconLoading
            v-if="props.loadingType === 'default'"
            :active="overlayLoaderActive"
            @restored="overlayLoaderShown = false"
          />
          <span v-else :class="ns.e('loading-track')" aria-hidden="true" />
        </slot>
      </div>
    </Transition>
  </button>
</template>

<script lang="ts" setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import {
  clearRipples,
  getVsColor,
  resolveVisualEnumProps,
  ripple,
  rippleCut,
  rippleGlow,
  rippleReverse,
  rippleRing,
} from '@vuesax-alpha/utils'
import {
  useColor,
  useGlobalComponentProps,
  useNamespace,
  useShape,
  useSize,
  useVuesaxBaseComponent,
} from '@vuesax-alpha/hooks'
import { IconLoading } from '@vuesax-alpha/components/icon'
import { buttonProps } from './button'

defineOptions({
  name: 'SButton',
})

const rawProps = defineProps(buttonProps)
const props = resolveVisualEnumProps(
  'button',
  useGlobalComponentProps('button', rawProps),
)
const emit = defineEmits<{
  (event: 'click', value: MouseEvent): void
}>()
const slots = defineSlots<{
  default?(): unknown
  prefix?(): unknown
  suffix?(): unknown
  animate?(): unknown
  loading?(): unknown
}>()

const ns = useNamespace('button')
const shape = useShape<'circle' | 'square'>()
const size = useSize<string | number>()

const root$ = ref<HTMLButtonElement>()
const showSpinner = computed(
  () => props.loading && props.loadingType === 'spinner' && !slots.loading,
)
type InlineLoadingPlacement = 'prefix' | 'suffix'

const inlineLoadingPlacement = computed<InlineLoadingPlacement | undefined>(
  () => {
    if (props.loadingType !== 'default') return undefined
    if (slots.prefix) return 'prefix'
    if (slots.suffix) return 'suffix'
    return undefined
  },
)
const inlineLoaderShown = shallowRef(false)
const inlineLoaderActive = shallowRef(false)
const overlayLoaderShown = shallowRef(false)
const overlayLoaderActive = shallowRef(false)
const overlayLoaderRequested = computed(
  () =>
    !!props.loading &&
    props.loadingType === 'default' &&
    !slots.loading &&
    !inlineLoadingPlacement.value,
)
watch(
  overlayLoaderRequested,
  (value) => {
    if (
      props.loadingType !== 'default' ||
      slots.loading ||
      inlineLoadingPlacement.value
    )
      overlayLoaderShown.value = false
    if (value) overlayLoaderShown.value = true
    overlayLoaderActive.value = value
  },
  { immediate: true },
)
const visualLoading = computed(
  () => props.loading || inlineLoaderShown.value || overlayLoaderShown.value,
)
let inlineLoaderFirstPaintFrame: number | undefined
let inlineLoaderStartFrame: number | undefined

const isInlineDefaultLoadingRequested = () =>
  props.loading &&
  props.loadingType === 'default' &&
  !slots.loading &&
  inlineLoadingPlacement.value !== undefined

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const startInlineLoaderAfterSwap = () => {
  if (!inlineLoaderShown.value || !isInlineDefaultLoadingRequested()) return
  inlineLoaderActive.value = true
}

const syncInlineLoader = () => {
  if (isInlineDefaultLoadingRequested()) {
    const wasShown = inlineLoaderShown.value
    inlineLoaderShown.value = true

    if (wasShown) {
      inlineLoaderActive.value = true
      return
    }

    if (prefersReducedMotion()) inlineLoaderActive.value = true
    return
  }

  if (!inlineLoadingPlacement.value) {
    inlineLoaderShown.value = false
    inlineLoaderActive.value = false
    return
  }
  if (!inlineLoaderShown.value) return

  if (inlineLoaderActive.value) {
    inlineLoaderActive.value = false
    return
  }

  inlineLoaderShown.value = false
}

const clearInitialInlineLoaderFrames = () => {
  if (inlineLoaderFirstPaintFrame !== undefined) {
    cancelAnimationFrame(inlineLoaderFirstPaintFrame)
    inlineLoaderFirstPaintFrame = undefined
  }

  if (inlineLoaderStartFrame !== undefined) {
    cancelAnimationFrame(inlineLoaderStartFrame)
    inlineLoaderStartFrame = undefined
  }
}

const scheduleInitialInlineLoader = () => {
  if (
    !isInlineDefaultLoadingRequested() ||
    prefersReducedMotion() ||
    typeof requestAnimationFrame !== 'function'
  ) {
    syncInlineLoader()
    return
  }

  inlineLoaderFirstPaintFrame = requestAnimationFrame(() => {
    inlineLoaderFirstPaintFrame = undefined
    inlineLoaderStartFrame = requestAnimationFrame(() => {
      inlineLoaderStartFrame = undefined
      syncInlineLoader()
    })
  })
}

const handleInlineSwapTransitionEnd = (
  event: TransitionEvent,
  placement: InlineLoadingPlacement,
) => {
  if (
    placement !== inlineLoadingPlacement.value ||
    event.propertyName !== 'opacity' ||
    !(event.target instanceof HTMLElement) ||
    event.target.dataset.icon !== 'loading'
  )
    return

  if (isInlineDefaultLoadingRequested()) {
    startInlineLoaderAfterSwap()
    return
  }

  inlineLoaderShown.value = false
}

const handleInlineLoaderRestored = (placement: InlineLoadingPlacement) => {
  if (placement !== inlineLoadingPlacement.value) return

  if (isInlineDefaultLoadingRequested()) {
    inlineLoaderActive.value = true
    return
  }

  inlineLoaderShown.value = false
}

let debounceTimer: ReturnType<typeof setTimeout> | undefined
let throttleTimer: ReturnType<typeof setTimeout> | undefined
let throttleLocked = false
let hasWarnedClickLimitConflict = false

const isClickLimitDelay = (value: number | false): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

const clearClickLimitTimers = () => {
  if (debounceTimer !== undefined) {
    clearTimeout(debounceTimer)
    debounceTimer = undefined
  }

  if (throttleTimer !== undefined) {
    clearTimeout(throttleTimer)
    throttleTimer = undefined
  }

  throttleLocked = false
}

watch(
  [() => props.debounce, () => props.throttle],
  ([debounce, throttle]) => {
    clearClickLimitTimers()

    const hasConflict =
      isClickLimitDelay(debounce) && isClickLimitDelay(throttle)

    if (hasConflict && !hasWarnedClickLimitConflict) {
      console.error(
        '[SButton] debounce and throttle cannot both be numbers. Only debounce will be applied.',
      )
      hasWarnedClickLimitConflict = true
    } else if (!hasConflict) {
      hasWarnedClickLimitConflict = false
    }
  },
  { immediate: true },
)

watch([() => props.disabled, () => props.loading], () => {
  clearClickLimitTimers()
})

watch([() => props.loading, () => props.loadingType], syncInlineLoader)

onMounted(scheduleInitialInlineLoader)

onBeforeUnmount(clearClickLimitTimers)
onBeforeUnmount(clearInitialInlineLoaderFrames)

const vsBaseClasses = useVuesaxBaseComponent(useColor())

const resolvedType = computed(() => {
  if (props.border) return 'border'
  if (props.flat) return 'flat'
  if (props.floating) return 'floating'
  if (props.gradient) return 'gradient'
  if (props.shadow) return 'shadow'
  if (props.relief) return 'relief'
  if (props.transparent) return 'transparent'
  return props.type
})

const resolvedShape = computed(() => {
  if (props.circle) return 'circle'
  if (props.square) return 'square'
  return shape.value
})

const buttonClasses = computed(() => {
  return [
    ns.b(),
    vsBaseClasses,
    resolvedShape.value && ns.m(resolvedShape.value),
    props.active && ns.m('active'),
    slots.animate && ns.m('animate'),
    props.animationType && ns.m(`animate-${props.animationType}`),
    props.animateInactive && ns.m('animate-inactive'),
    props.block && ns.m('block'),
    props.icon && ns.m('icon'),
    visualLoading.value && ns.m('loading'),
    visualLoading.value && ns.m(`loading-${props.loadingType}`),
    ns.em('size', String(size.value)),
    ns.m(resolvedType.value),
    props.upload && ns.m('upload'),
  ]
})

const buttonStyles = computed(() => {
  return [
    ns.cssVar({
      color: getVsColor(props.color),
    }),
  ]
})

const mouseDown = (event: MouseEvent) => {
  if (props.disabled || visualLoading.value) return
  if (event.type !== 'click' && event.button !== 0) return
  const ink =
    ['flat', 'border', 'transparent', 'dashed'].includes(resolvedType.value) &&
    !props.active
      ? 'inherit'
      : undefined
  if (props.ripple === 'reverse') rippleReverse(event, ink)
  else if (props.ripple === 'cut') rippleCut(event, ink)
  else if (props.ripple === 'ring') rippleRing(event, ink)
  else if (props.ripple === 'glow') rippleGlow(event, ink)
  else ripple(event, ink)
}
onBeforeUnmount(() => {
  if (root$.value) clearRipples(root$.value)
})

const handleClick = (event: MouseEvent) => {
  if (props.disabled || visualLoading.value) {
    event.preventDefault()
    return
  }

  if (event.detail === 0) mouseDown(event)

  if (isClickLimitDelay(props.debounce)) {
    if (debounceTimer !== undefined) clearTimeout(debounceTimer)

    debounceTimer = setTimeout(() => {
      debounceTimer = undefined
      if (!props.disabled && !visualLoading.value) emit('click', event)
    }, props.debounce)
    return
  }

  if (isClickLimitDelay(props.throttle)) {
    if (throttleLocked) return

    throttleLocked = true
    emit('click', event)
    throttleTimer = setTimeout(() => {
      throttleTimer = undefined
      throttleLocked = false
    }, props.throttle)
    return
  }

  emit('click', event)
}
</script>
