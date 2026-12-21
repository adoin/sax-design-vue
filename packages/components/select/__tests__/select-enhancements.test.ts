import { defineComponent, h, nextTick, ref, toRaw } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import zhCn from '@vuesax-alpha/locale/lang/zh-cn'
import { localeContextKey } from '@vuesax-alpha/hooks'
import Select from '../src/select.vue'
import ConfigProvider from '../../config-provider/src/config-provider'
import { selectProps } from '../src/select'
import type { ComponentMountingOptions } from '@vue/test-utils'

const PopperStub = defineComponent({
  name: 'SPopper',
  props: {
    popperClass: [String, Array, Object],
    popperStyle: [Object, Array],
    fit: Boolean,
  },
  setup(_, { expose }) {
    expose({
      contentRef: undefined,
      isFocusInsideContent: false,
      popperPlacement: 'bottom',
      updatePopper: () => undefined,
    })
  },
  template:
    '<div class="popper-stub"><slot /><div class="popper-content"><slot name="content" /></div></div>',
})

const virtualScrollToIndex = vi.fn()
const virtualScrollToOffset = vi.fn()
const virtualMeasure = vi.fn()

const VirtualListStub = defineComponent({
  name: 'SVirtualList',
  props: {
    items: {
      type: Array,
      default: () => [],
    },
  },
  setup(props, { expose, slots }) {
    expose({
      scrollToIndex: virtualScrollToIndex,
      scrollToOffset: virtualScrollToOffset,
      measure: virtualMeasure,
    })

    return () =>
      h(
        'div',
        { class: 'virtual-list-stub' },
        props.items.map((item, index) =>
          slots.default?.({ item, index, keyValue: index }),
        ),
      )
  },
})

const mountSelect = (
  props: Record<string, unknown>,
  slots: NonNullable<ComponentMountingOptions<typeof Select>['slots']> = {},
  locale?: typeof zhCn,
) =>
  mount(Select, {
    props,
    slots,
    global: {
      provide: locale
        ? {
            [localeContextKey as symbol]: ref(locale),
          }
        : {},
      stubs: {
        SPopper: PopperStub,
        SScrollbar: { template: '<div><slot /></div>' },
        STag: {
          props: ['size'],
          template: '<span class="tag-stub" :data-size="size"><slot /></span>',
        },
        SIcon: { template: '<i class="icon-stub" />' },
        IconClose: { template: '<i />' },
        IconLoading: { template: '<i />' },
        SCollapseTransition: { template: '<div><slot /></div>' },
        SVirtualList: VirtualListStub,
      },
    },
  })

afterEach(() => {
  vi.useRealTimers()
})

describe('Select enhanced capabilities', () => {
  it('paints the popup before starting a bounded particle animation and cleans up on unmount', async () => {
    const frames = new Map<number, FrameRequestCallback>()
    let id = 0
    const request = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback) => {
        frames.set(++id, callback)
        return id
      })
    const cancel = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation((id) => {
        frames.delete(id)
      })
    const advance = async (time: number) => {
      const callbacks = [...frames.values()]
      frames.clear()
      callbacks.forEach((callback) => callback(time))
      await nextTick()
    }
    const wrapper = mountSelect({
      modelValue: '',
      placeholder: 'Choose an option',
      options: [{ value: 'a', label: 'Alpha' }],
    })
    await wrapper.get('.s-select').trigger('focusin')
    expect(wrapper.find('filter').exists()).toBe(false)
    expect(
      wrapper.get('.s-placeholder-text__dissolve').attributes('style') || '',
    ).not.toContain('opacity: 0')
    await advance(0)
    expect(wrapper.find('filter').exists()).toBe(false)
    await advance(16)
    expect(wrapper.get('feTurbulence').attributes('numOctaves')).toBe('2')
    wrapper.unmount()
    expect(frames.size).toBe(0)
    request.mockRestore()
    cancel.mockRestore()
  })

  it('uses a trailing control loader and blocks input without clearing the selection', () => {
    const wrapper = mountSelect({
      modelValue: 'a',
      loading: true,
      options: [{ value: 'a', label: 'Alpha' }],
    })
    expect(wrapper.find('.s-control-loading').exists()).toBe(true)
    expect(wrapper.find('.s-select__arrow').exists()).toBe(false)
    expect(
      wrapper.get<HTMLInputElement>('.s-select__input').element.disabled,
    ).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })
  it('uses placeholder as the floating label and prioritizes an explicit label', async () => {
    const wrapper = mountSelect({
      modelValue: '',
      labelFloat: true,
      placeholder: 'Choose a city',
      options: [{ label: 'Paris', value: 'paris' }],
    })
    expect(wrapper.get('.s-select__label').text()).toBe('Choose a city')
    expect(wrapper.get('.s-select__label').classes()).toContain(
      'is-placeholder',
    )
    await wrapper.setProps({ modelValue: 'paris' })
    expect(wrapper.get('.s-select__label').classes()).not.toContain(
      'is-placeholder',
    )
    await wrapper.setProps({ label: 'City' })
    expect(wrapper.get('.s-select__label').text()).toBe('City')
    await wrapper.setProps({
      label: '',
      placeholder: 'Choose again',
      modelValue: '',
    })
    expect(wrapper.get('.s-select__label').text()).toBe('Choose again')
    expect(wrapper.get('.s-select__label').classes()).toContain(
      'is-placeholder',
    )
    wrapper.unmount()
  })

  it('keeps an empty multiple floating label inside without duplicate placeholder text', () => {
    const wrapper = mountSelect({
      modelValue: [],
      multiple: true,
      filterable: true,
      labelFloat: true,
      placeholder: 'Choose cities',
    })
    expect(wrapper.get('.s-select__label').text()).toBe('Choose cities')
    expect(wrapper.get('.s-select__label').classes()).toContain(
      'is-placeholder',
    )
    expect(
      wrapper.get('.s-select__input-filter').attributes('placeholder'),
    ).toBe('')
    wrapper.unmount()
  })

  it.each([
    ['', undefined],
    ['', ''],
    [0, undefined],
    ['none', 'none'],
  ])(
    'floats the label for a displayed option with value %j and empty sentinel %j',
    async (value, notValue) => {
      const wrapper = mountSelect({
        modelValue: value,
        ...(notValue === undefined ? {} : { notValue }),
        labelFloat: true,
        placeholder: 'Status',
        options: [{ label: 'All statuses', value }],
      })
      await nextTick()
      expect(
        wrapper.get<HTMLInputElement>('.s-select__input').element.value,
      ).toBe('All statuses')
      expect(wrapper.get('.s-select__label').classes()).not.toContain(
        'is-placeholder',
      )
      wrapper.unmount()
    },
  )

  it('updates floating occupancy when empty-string option data arrives', async () => {
    const wrapper = mountSelect({
      modelValue: '',
      labelFloat: true,
      placeholder: 'Status',
      options: [],
    })
    expect(wrapper.get('.s-select__label').classes()).toContain(
      'is-placeholder',
    )
    await wrapper.setProps({ options: [{ label: 'All statuses', value: '' }] })
    await nextTick()
    expect(wrapper.get('.s-select__label').classes()).not.toContain(
      'is-placeholder',
    )
    wrapper.unmount()
  })

  it.each(['small', 'default', 'large'] as const)(
    'renders the inherited %s size class',
    (size) => {
      const wrapper = mountSelect({ size })
      expect(wrapper.get('.s-select').classes()).toContain(`s-select--${size}`)
    },
  )

  it.each(['small', 'default', 'large'] as const)(
    'uses the %s size for visible and measured multiple tags',
    async (size) => {
      const wrapper = mountSelect({
        size,
        multiple: true,
        modelValue: ['ada', 'grace'],
        options: [
          { label: 'Ada', value: 'ada' },
          { label: 'Grace', value: 'grace' },
        ],
      })
      await nextTick()
      const tags = wrapper.findAll('.tag-stub')
      expect(tags.length).toBeGreaterThan(2)
      expect(tags.every((tag) => tag.attributes('data-size') === size)).toBe(
        true,
      )
    },
  )

  it('disables the native trigger and cancels keyboard opening when disabled', async () => {
    const wrapper = mountSelect({
      disabled: true,
      options: [{ label: 'A', value: 'a' }],
    })
    const input = wrapper.get<HTMLInputElement>('.s-select__input')
    expect(input.element.disabled).toBe(true)
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.find('.s-select.is-open').exists()).toBe(false)
    await wrapper.setProps({ disabled: false })
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.find('.s-select.is-open').exists()).toBe(true)
    await wrapper.setProps({ disabled: true })
    expect(input.element.disabled).toBe(true)
    expect(wrapper.find('.s-select.is-open').exists()).toBe(false)
    await wrapper.setProps({ disabled: false })
    expect(wrapper.find('.s-select.is-open').exists()).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })
  it('keeps square geometry on the trigger and popup while open', async () => {
    const wrapper = mountSelect({
      modelValue: '',
      shape: 'square',
      options: [{ value: 'design', label: 'Design' }],
    })
    await nextTick()

    expect(wrapper.get('.s-select').classes()).toContain('is-square')

    await wrapper.get('.s-select').trigger('mouseenter')
    await wrapper.get('.s-select').trigger('click')
    await nextTick()

    expect(wrapper.get('.s-select').classes()).toEqual(
      expect.arrayContaining(['is-square', 'is-open']),
    )
    expect(wrapper.getComponent(PopperStub).props('popperClass')).toEqual(
      expect.arrayContaining(['s-select__content', 'is-square']),
    )
  })

  it('retains a long selected label and its full title when space runs out', async () => {
    const label = '长标签'.repeat(30)
    const wrapper = mountSelect({
      multiple: true,
      modelValue: ['a'],
      options: [
        { value: 'a', label },
        { value: 'b', label: 'B' },
      ],
    })
    await nextTick()
    const first = wrapper.get('.s-select__tags > .tag-stub')
    expect(first.attributes('title')).toBe(label)
    expect(first.text()).toBe(label)
    expect(wrapper.find('.s-select__tag-count').exists()).toBe(false)
    await wrapper.setProps({ modelValue: ['a', 'b'], maxCollapseTags: 1 })
    await nextTick()
    expect(wrapper.get('.s-select__tag-count').text()).toBe('+ 1')
    expect(wrapper.get('.s-select__tag-count').attributes('title')).toBe('B')
  })

  it('collapses overflowing multiple tags by default', () => {
    expect(selectProps.collapseTags.default).toBe(true)
  })

  it('uses cached options to restore a selected label', async () => {
    const wrapper = mountSelect({
      modelValue: 'cached',
      options: [{ value: 'current', label: 'Current result' }],
      cachedOptions: [{ value: 'cached', label: 'Cached result' }],
    })
    await nextTick()

    expect(
      (wrapper.get('.s-select__input').element as HTMLInputElement).value,
    ).toBe('Cached result')
  })

  it.each(['normal', 'grouped', 'virtual'])(
    'renders custom %s options with reactive search context',
    async (mode) => {
      vi.useFakeTimers()
      const option = { value: 'hz', name: 'Hangzhou' }
      const group = { label: 'Cities', options: [option] }
      const renderItem = vi.fn((item, context) =>
        h(
          'strong',
          { class: 'custom-option' },
          context.highlight(context.label),
        ),
      )
      const wrapper = mountSelect({
        modelValue: 'hz',
        filterable: true,
        highlightSearch: true,
        optionProps: { label: 'name' },
        options: mode === 'grouped' ? [] : [option],
        optionGroups: mode === 'grouped' ? [group] : [],
        virtual: mode === 'virtual',
        virtualConfig: { threshold: 1 },
        renderItem,
      })
      await nextTick()
      expect(wrapper.get('.custom-option').text()).toBe('Hangzhou')
      expect(renderItem).toHaveBeenLastCalledWith(
        option,
        expect.objectContaining({
          keyword: 'Hangzhou',
          matched: true,
          selected: true,
          group: mode === 'grouped' ? group : undefined,
        }),
      )
      await wrapper.get('.s-select').trigger('click')
      await wrapper.get('.s-select__input').setValue('ZHOU')
      vi.runAllTimers()
      await nextTick()
      expect(wrapper.get('.custom-option mark').text()).toBe('zhou')
      expect(renderItem).toHaveBeenLastCalledWith(
        option,
        expect.objectContaining({ keyword: 'ZHOU', matched: true }),
      )
      await wrapper.setProps({ highlightSearch: false })
      expect(wrapper.find('.custom-option mark').exists()).toBe(false)
      expect(renderItem).toHaveBeenLastCalledWith(
        option,
        expect.objectContaining({ keyword: 'ZHOU', matched: true }),
      )
    },
  )

  it('prefers the option slot over renderItem and exposes search helpers', async () => {
    const renderItem = vi.fn(() => 'callback')
    const wrapper = mountSelect(
      { options: [{ value: 'a', label: 'Alpha' }], renderItem },
      {
        option: ({ label, highlight }) => h('em', highlight(label)),
      },
    )
    await nextTick()
    expect(wrapper.get('em').text()).toBe('Alpha')
    expect(renderItem).not.toHaveBeenCalled()
  })

  it('highlights text matched by data-driven filtering', async () => {
    vi.useFakeTimers()
    const wrapper = mountSelect({
      modelValue: '',
      filterable: true,
      highlightSearch: true,
      options: [
        { value: 'shanghai', label: 'Shanghai' },
        { value: 'hangzhou', label: 'Hangzhou' },
      ],
    })

    await wrapper.get('.s-select').trigger('click')
    await wrapper.get('.s-select__input').setValue('zhou')
    vi.runAllTimers()
    await nextTick()

    expect(wrapper.get('.s-select__option-highlight').text()).toBe('zhou')
    expect(wrapper.findAll('.s-select__option:not(.is-hidden)')).toHaveLength(1)
  })

  it('bulk-selects visible options and exposes footer counts', async () => {
    const wrapper = mountSelect(
      {
        modelValue: [],
        multiple: true,
        options: [
          { value: 'ada', label: 'Ada' },
          { value: 'grace', label: 'Grace' },
        ],
        selectionTools: ['all'],
      },
      {
        footer: (scope) =>
          h(
            'span',
            { class: 'counts' },
            `${scope.selectedCount}/${scope.filteredCount}/${scope.totalCount}`,
          ),
      },
    )
    await nextTick()

    expect(wrapper.get('.counts').text()).toBe('0/2/2')
    await wrapper.get('.s-select__selection-tool').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['ada', 'grace'],
    ])
  })

  it('replaces the text summary with the search field while open', async () => {
    const wrapper = mountSelect({
      modelValue: ['ada'],
      multiple: true,
      filterable: true,
      multipleDisplayMode: 'text',
      searchPlaceholder: 'Filter members',
      options: [{ value: 'ada', label: 'Ada Lovelace' }],
    })
    await nextTick()

    expect(wrapper.get('.s-select__selection-text').text()).toBe('Ada Lovelace')
    await wrapper.get('.s-select').trigger('mouseenter')
    await wrapper.get('.s-select').trigger('click')
    await nextTick()

    expect(wrapper.find('.s-select__selection-text').exists()).toBe(false)
    expect(
      wrapper.get('.s-select__input-filter').attributes('placeholder'),
    ).toBe('')
    expect(wrapper.get('.s-select__placeholder').text()).toBe('Filter members')
    expect(wrapper.get('.s-select__input').attributes('placeholder')).toBe('')
  })

  it('keeps the placeholder visible for an empty filterable multiple select', async () => {
    const wrapper = mountSelect({
      modelValue: [],
      multiple: true,
      filterable: true,
      placeholder: 'Choose members',
      options: [{ value: 'ada', label: 'Ada Lovelace' }],
    })
    await nextTick()

    const filterInput = wrapper.get('.s-select__input-filter')
    expect(filterInput.attributes('placeholder')).toBe('')
    expect(wrapper.get('.s-select__placeholder').text()).toBe('Choose members')
    expect(filterInput.classes()).not.toContain('is-idle')
  })

  it('uses the configured locale for built-in selection tools', async () => {
    const wrapper = mountSelect(
      {
        modelValue: [],
        multiple: true,
        options: [{ value: 'ada', label: 'Ada' }],
        selectionTools: ['all', 'invert', 'clear'],
      },
      {},
      zhCn,
    )
    await nextTick()

    expect(
      wrapper.findAll('.s-select__selection-tool').map((tool) => tool.text()),
    ).toEqual(['全选', '反选', '清空'])
  })

  it('only writes hover state on the previous and next option', async () => {
    const wrapper = mountSelect({
      virtual: true,
      virtualConfig: { threshold: 1 },
      options: Array.from({ length: 100 }, (_, value) => ({
        value,
        label: `Item ${value}`,
      })),
    })
    await nextTick()
    let writes = 0
    const items = wrapper
      .getComponent(VirtualListStub)
      .props('items') as Array<{ hover: boolean }>
    for (const option of items) {
      let hover = option.hover
      Object.defineProperty(toRaw(option), 'hover', {
        configurable: true,
        get: () => hover,
        set: (value: boolean) => {
          writes++
          hover = value
        },
      })
    }
    const rows = wrapper.findAll('.s-select__option')
    await rows[1].trigger('mouseenter')
    expect(writes).toBe(1)
    writes = 0
    await rows[50].trigger('mouseenter')
    expect(writes).toBe(2)
    expect(items[1].hover).toBe(false)
    expect(items[50].hover).toBe(true)
  })

  it('only scrolls a virtual list for keyboard navigation, not mouse hover', async () => {
    const wrapper = mountSelect({
      modelValue: '',
      virtual: true,
      virtualConfig: { threshold: 1 },
      options: [
        { value: 'alpha', label: 'Alpha' },
        { value: 'beta', label: 'Beta' },
        { value: 'gamma', label: 'Gamma' },
      ],
    })
    await nextTick()

    await wrapper.findAll('.s-select__option')[1].trigger('mouseenter')
    await nextTick()
    expect(virtualScrollToIndex).not.toHaveBeenCalled()

    const input = wrapper.get('.s-select__input')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()

    expect(virtualScrollToIndex).toHaveBeenCalledTimes(1)
  })

  it('keeps popup width under Select control during Popper repositioning', async () => {
    const auto = mountSelect({
      modelValue: '',
      options: [{ value: 'a', label: 'Option A' }],
    })
    vi.spyOn(
      auto.get('.s-select').element,
      'getBoundingClientRect',
    ).mockReturnValue({ width: 200.4 } as DOMRect)
    await auto.get('.s-select').trigger('mouseenter')
    await auto.get('.s-select').trigger('click')
    await nextTick()
    await nextTick()

    const autoPopper = auto.getComponent(PopperStub)
    expect(autoPopper.props('fit')).toBe(false)
    expect(
      (autoPopper.props('popperStyle') as Record<string, string>[])[1].width,
    ).toBe('200.4px')

    const explicit = mountSelect({
      modelValue: '',
      options: [{ value: 'a', label: 'Option A' }],
      popupConfig: { width: 260 },
    })
    const explicitPopper = explicit.getComponent(PopperStub)
    expect(explicitPopper.props('fit')).toBe(false)
    expect(
      (explicitPopper.props('popperStyle') as Record<string, string>[])[1]
        .width,
    ).toBe('260px')
  })
})

describe('Select option-ordered multiple values', () => {
  const options = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
    { value: 'c', label: 'C' },
  ]
  it.each([undefined, false, true])(
    'sortByOptionOrder=%s applies to clicks and matching change payloads',
    async (enabled) => {
      const wrapper = mountSelect({
        multiple: true,
        sortByOptionOrder: enabled,
        modelValue: [],
        options,
      })
      await nextTick()
      await wrapper.findAll('.s-select__option')[2].trigger('click')
      await wrapper.setProps({ modelValue: ['c'] })
      await wrapper.findAll('.s-select__option')[0].trigger('click')
      const expected = enabled ? ['a', 'c'] : ['c', 'a']
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([expected])
      expect(wrapper.emitted('change')?.at(-1)).toEqual([expected])
      wrapper.unmount()
    },
  )
  it('normalizes existing values, preserves unavailable values, and follows option order changes', async () => {
    const wrapper = mountSelect({
      multiple: true,
      sortByOptionOrder: true,
      modelValue: ['c', 'missing', 'a'],
      options,
    })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a', 'c', 'missing'],
    ])
    await wrapper.setProps({
      modelValue: ['a', 'c', 'missing'],
      options: [...options].reverse(),
    })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['c', 'a', 'missing'],
    ])
    wrapper.unmount()
  })
  it('applies ordering to bulk selection', async () => {
    const wrapper = mountSelect({
      multiple: true,
      sortByOptionOrder: true,
      modelValue: ['c'],
      options,
      selectionTools: ['all'],
    })
    await nextTick()
    await wrapper.get('.s-select__selection-tool').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a', 'b', 'c'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([['a', 'b', 'c']])
    wrapper.unmount()
  })
  it('inherits global configuration and allows explicit local false', async () => {
    const local = ref<boolean>()
    const wrapper = mount(
      () =>
        h(ConfigProvider, { select: { sortByOptionOrder: true } }, () =>
          h(Select, {
            multiple: true,
            modelValue: ['c', 'a'],
            sortByOptionOrder: local.value,
            options,
          }),
        ),
      { global: { stubs: { SPopper: PopperStub } } },
    )
    await nextTick()
    const select = wrapper.getComponent(Select)
    expect(select.emitted('update:modelValue')?.at(-1)).toEqual([['a', 'c']])
    local.value = false
    await nextTick()
    await select.findAll('.s-select__option')[1].trigger('click')
    expect(select.emitted('update:modelValue')?.at(-1)).toEqual([
      ['c', 'a', 'b'],
    ])
    wrapper.unmount()
  })
  it.each(['grouped', 'virtual'])(
    'sorts all values in %s options',
    async (mode) => {
      const wrapper = mountSelect({
        multiple: true,
        sortByOptionOrder: true,
        modelValue: ['c'],
        options: mode === 'virtual' ? options : [],
        optionGroups: mode === 'grouped' ? [{ label: 'Group', options }] : [],
        virtual: mode === 'virtual',
      })
      await nextTick()
      await wrapper.findAll('.s-select__option')[0].trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a', 'c']])
      wrapper.unmount()
    },
  )
  it('matches object values without mutating the incoming array', async () => {
    const value = [{ id: 2 }, { id: 1 }]
    const wrapper = mountSelect({
      multiple: true,
      sortByOptionOrder: true,
      modelValue: value,
      options: [
        { label: 'One', value: { id: 1 } },
        { label: 'Two', value: { id: 2 } },
      ],
    })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [{ id: 1 }, { id: 2 }],
    ])
    expect(value).toEqual([{ id: 2 }, { id: 1 }])
    wrapper.unmount()
  })
})
