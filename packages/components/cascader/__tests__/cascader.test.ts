import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import Cascader from '../src/cascader.vue'
import { SHOW_CHILD } from '../src/cascader'
import PlaceholderText from '../../base/src/placeholder-text.vue'
import type { CascaderOption } from '../src/cascader'

const PopperStub = defineComponent({
  name: 'SPopper',
  props: {
    visible: Boolean,
    popperStyle: [Object, Array],
  },
  emits: ['update:visible'],
  setup(_, { expose }) {
    expose({ updatePopper: () => undefined })
  },
  template:
    '<div class="popper-stub"><slot /><div v-if="visible" class="popper-content"><slot name="content" /></div></div>',
})

const mountCascader = (props: Record<string, unknown>) =>
  mount(Cascader, {
    props: { defaultOpen: true, teleported: false, ...props },
    global: {
      stubs: {
        SPopper: PopperStub,
        SIcon: { template: '<i class="icon-stub" />' },
      },
    },
  })

const options = [
  {
    value: 'zhejiang',
    label: 'Zhejiang',
    children: [
      { value: 'hangzhou', label: 'Hangzhou' },
      { value: 'ningbo', label: 'Ningbo' },
    ],
  },
  {
    value: 'jiangsu',
    label: 'Jiangsu',
    children: [{ value: 'nanjing', label: 'Nanjing' }],
  },
]

describe('Cascader', () => {
  it('keeps the first responsive tag but respects an explicit zero limit', async () => {
    const label = '路径'.repeat(80)
    const wrapper = mountCascader({
      multiple: true,
      options: [{ label, value: 'a' }],
      modelValue: [['a']],
    })
    await nextTick()
    expect(
      wrapper
        .get('.s-cascader__selection > .s-cascader__tag')
        .attributes('title'),
    ).toBe(label)
    await wrapper.setProps({ maxTagCount: 0 })
    expect(
      wrapper.get('.s-cascader__selection > .s-cascader__tag--more').text(),
    ).toBe('+1')
    wrapper.unmount()
  })
  it.each(['', 0])(
    'keeps the floating label above the option with value %j',
    (value) => {
      const wrapper = mountCascader({
        defaultOpen: false,
        modelValue: [value],
        options: [{ value, label: 'All' }],
        labelFloat: true,
        placeholder: 'Destination',
      })
      expect(wrapper.get('.s-cascader__value').text()).toBe('All')
      expect(wrapper.get('.s-cascader__label').classes()).not.toContain(
        'is-placeholder',
      )
      wrapper.unmount()
    },
  )

  it.each([true, false])(
    'does not overlap custom empty-path display text with a placeholder (floating: %j)',
    async (labelFloat) => {
      const wrapper = mountCascader({
        defaultOpen: false,
        modelValue: [],
        options,
        label: 'Destination',
        placeholder: 'Choose a destination',
        labelFloat,
        displayRender: () => 'All destinations',
      })
      expect(wrapper.get('.s-cascader__value').text()).toBe('All destinations')
      expect(wrapper.get('.s-cascader__label').classes()).not.toContain(
        'is-placeholder',
      )
      if (!labelFloat)
        expect(wrapper.getComponent(PlaceholderText).props('hidden')).toBe(true)
      await wrapper.setProps({ displayRender: undefined })
      if (labelFloat)
        expect(wrapper.get('.s-cascader__label').classes()).toContain(
          'is-placeholder',
        )
      else
        expect(wrapper.getComponent(PlaceholderText).props('hidden')).toBe(
          false,
        )
      wrapper.unmount()
    },
  )
  it('prioritizes loading over clear/custom suffix and closes the popup', async () => {
    const wrapper = mountCascader({
      options,
      modelValue: ['zhejiang', 'hangzhou'],
      clearable: true,
    })
    await wrapper.setProps({ loading: true })
    expect(wrapper.find('.s-control-loading').exists()).toBe(true)
    expect(wrapper.find('.s-cascader__clear').exists()).toBe(false)
    expect(wrapper.getComponent(PopperStub).props('visible')).toBe(false)
    expect(wrapper.get('[role="combobox"]').attributes('aria-busy')).toBe(
      'true',
    )
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })
  it('matches Select label-float behavior across empty, open, and selected states', async () => {
    const wrapper = mountCascader({
      defaultOpen: false,
      modelValue: [],
      options,
      label: 'Destination',
      labelFloat: true,
      placeholder: 'Choose a destination',
    })
    const label = wrapper.get('.s-cascader__label')

    expect(wrapper.get('.s-cascader').classes()).toContain(
      's-cascader--has-label',
    )
    expect(wrapper.get('.s-cascader').attributes('aria-label')).toBe(
      'Destination',
    )
    expect(label.classes()).toContain('is-placeholder')
    expect(wrapper.find('.s-cascader__value.is-placeholder').exists()).toBe(
      false,
    )

    wrapper.getComponent(PopperStub).vm.$emit('update:visible', true)
    await nextTick()
    expect(label.classes()).not.toContain('is-placeholder')

    wrapper.getComponent(PopperStub).vm.$emit('update:visible', false)
    await wrapper.setProps({ modelValue: ['zhejiang', 'hangzhou'] })
    expect(label.classes()).not.toContain('is-placeholder')

    await wrapper.get('.s-cascader__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    await wrapper.setProps({ modelValue: [] })
    expect(label.classes()).toContain('is-placeholder')
  })

  it('keeps a persistent label and supports floating labels in searchable multiple mode', async () => {
    const persistent = mountCascader({
      modelValue: [],
      options,
      label: 'Destination',
      placeholder: 'Choose a destination',
    })
    expect(persistent.get('.s-cascader__label').classes()).not.toContain(
      'is-placeholder',
    )
    expect(persistent.get('.s-cascader__value.is-placeholder').text()).toBe(
      'Choose a destination',
    )

    const searchable = mountCascader({
      defaultOpen: false,
      modelValue: [],
      options,
      multiple: true,
      showSearch: true,
      label: 'Destination',
      labelFloat: true,
    })
    const input = searchable.get<HTMLInputElement>('.s-cascader__search-input')
    expect(input.attributes('placeholder')).toBe('')
    expect(input.attributes('aria-label')).toBe('Destination')
    expect(searchable.get('.s-cascader__label').classes()).toContain(
      'is-placeholder',
    )

    await input.setValue('hang')
    expect(searchable.get('.s-cascader__label').classes()).not.toContain(
      'is-placeholder',
    )

    await input.setValue('')
    await searchable.setProps({ modelValue: [['zhejiang', 'hangzhou']] })
    expect(searchable.get('.s-cascader__label').classes()).not.toContain(
      'is-placeholder',
    )
  })

  it('matches flat menus to the trigger while sizing hierarchical menus by content', async () => {
    const wrapper = mountCascader({ modelValue: [], options })
    wrapper.getComponent(PopperStub).vm.$emit('update:visible', true)
    await nextTick()
    await nextTick()

    expect(
      (wrapper.getComponent(PopperStub).props('popperStyle') as object[])[0],
    ).toMatchObject({ minWidth: undefined })

    const configured = mountCascader({
      modelValue: [],
      options,
      popupConfig: { minWidth: 240 },
    })
    expect(
      (configured.getComponent(PopperStub).props('popperStyle') as object[])[0],
    ).toMatchObject({ minWidth: '240px' })

    const flatOptions = [{ value: 'frontend', label: 'Frontend' }]
    const flat = mountCascader({ modelValue: [], options: flatOptions })
    vi.spyOn(
      flat.get('.s-cascader').element,
      'getBoundingClientRect',
    ).mockReturnValue({ width: 220 } as DOMRect)
    flat.getComponent(PopperStub).vm.$emit('update:visible', true)
    await nextTick()
    await nextTick()
    expect(
      (flat.getComponent(PopperStub).props('popperStyle') as object[])[0],
    ).toMatchObject({ minWidth: '220px' })

    const fixed = mountCascader({
      modelValue: [],
      options: flatOptions,
      popupConfig: { width: 300 },
    })
    expect(
      (fixed.getComponent(PopperStub).props('popperStyle') as object[])[0],
    ).toMatchObject({ width: '300px', minWidth: undefined })
  })

  it('applies square geometry to the trigger', () => {
    const wrapper = mountCascader({ modelValue: [], options, shape: 'square' })

    expect(wrapper.get('.s-cascader').classes()).toContain('is-square')
  })

  it('selects a leaf path and returns the selected option path', async () => {
    const wrapper = mountCascader({ modelValue: [], options })

    await wrapper.findAll('.s-cascader__option')[0].trigger('click')
    await nextTick()
    await wrapper
      .findAll('.s-cascader__menu')[1]
      .findAll('button')[0]
      .trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['zhejiang', 'hangzhou'],
    ])
    expect(wrapper.emitted('change')?.at(-1)?.[1]).toEqual([
      options[0],
      options[0].children[0],
    ])
  })

  it('supports custom option field names', async () => {
    const wrapper = mountCascader({
      modelValue: [],
      fieldNames: { value: 'id', label: 'name', children: 'items' },
      options: [
        {
          id: 1,
          name: 'Engineering',
          items: [{ id: 2, name: 'Frontend' }],
        },
      ],
    })

    expect(wrapper.text()).toContain('Engineering')
    await wrapper.get('.s-cascader__option').trigger('click')
    await nextTick()
    await wrapper.findAll('.s-cascader__menu')[1].get('button').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1, 2]])
  })

  it('filters and highlights full option paths', async () => {
    const wrapper = mountCascader({ modelValue: [], options, showSearch: true })
    await wrapper.get('.s-cascader__search-input').setValue('hang')
    await nextTick()

    expect(wrapper.findAll('.s-cascader__search-option')).toHaveLength(1)
    expect(wrapper.get('.s-cascader__highlight').text()).toBe('Hang')
    expect(wrapper.get('.s-cascader__search-option').text()).toContain(
      'Zhejiang / Hangzhou',
    )
  })

  it('selects the active search result with the keyboard', async () => {
    const wrapper = mountCascader({ modelValue: [], options, showSearch: true })
    const input = wrapper.get('.s-cascader__search-input')

    await input.setValue('ning')
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['zhejiang', 'ningbo'],
    ])
  })

  it('cascades multiple selection and can emit child paths', async () => {
    const wrapper = mountCascader({
      modelValue: [],
      options,
      multiple: true,
      showCheckedStrategy: SHOW_CHILD,
    })

    await wrapper.findAll('.s-cascader__option')[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [
        ['zhejiang', 'hangzhou'],
        ['zhejiang', 'ningbo'],
      ],
    ])
  })

  it('loads an empty non-leaf option once', async () => {
    const lazyOptions: CascaderOption[] = [
      { value: 'async', label: 'Async', isLeaf: false },
    ]
    const loadData = vi.fn(async (path: typeof lazyOptions) => {
      path[0].children = [{ value: 'loaded', label: 'Loaded' }]
    })
    const wrapper = mountCascader({
      modelValue: [],
      options: lazyOptions,
      loadData,
    })

    await wrapper.get('.s-cascader__option').trigger('click')
    await nextTick()

    expect(loadData).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Loaded')
  })

  it('emits controlled open and clear events', async () => {
    const wrapper = mountCascader({
      modelValue: ['jiangsu', 'nanjing'],
      options,
      open: true,
      allowClear: true,
    })

    await wrapper.get('.s-cascader__clear').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })
})
