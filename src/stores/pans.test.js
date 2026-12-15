import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { usePansStore } from './pans'

function stubLocalStorage(initial = {}) {
  const data = { ...initial }
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key) => (key in data ? data[key] : null),
      setItem: (key, value) => {
        data[key] = String(value)
      },
    },
  })
  return data
}

describe('pans store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('update', () => {
    let storage

    beforeEach(() => {
      storage = stubLocalStorage()
    })

    it('stores a valid size', () => {
      const store = usePansStore()
      store.initialize()
      store.update({ index: 0, key: 'diameter', value: 22.5 })
      expect(store.pans[0].diameter).toBe(22.5)
    })

    // An emptied field arrives as parseFloat('') = NaN. In an English locale, "22,5" arrives as 225.
    it.each([NaN, 0, 0.5, -3, 101, 225, Infinity])('keeps the previous size for %s', (value) => {
      const store = usePansStore()
      store.initialize()
      store.update({ index: 0, key: 'diameter', value })
      store.update({ index: 0, key: 'height', value })
      expect(store.pans[0].diameter).toBe(16.5)
      expect(store.pans[0].height).toBe(8)
    })

    it('saves only valid sizes', async () => {
      const store = usePansStore()
      store.initialize()
      store.update({ index: 0, key: 'diameter', value: 22 })
      store.update({ index: 0, key: 'height', value: NaN })
      await nextTick()
      const saved = JSON.parse(storage['vuex/pans']).pans[0]
      expect(saved).toMatchObject({ diameter: 22, height: 8 })
    })

    it('stores any label', () => {
      const store = usePansStore()
      store.initialize()
      store.update({ index: 0, key: 'label', value: '' })
      expect(store.pans[0].label).toBe('')
    })
  })

  describe('initialize', () => {
    // NaN was saved as null by JSON.stringify before sizes were validated.
    it('repairs invalid sizes saved earlier', () => {
      stubLocalStorage({
        'vuex/pans': JSON.stringify({
          pans: [
            { label: 'Kaputt', diameter: null, height: 0, active: true },
            { label: 'Gut', diameter: 18, height: 7, active: false },
          ],
          selected: 0,
        }),
      })
      const store = usePansStore()
      store.initialize()
      expect(store.pans).toEqual([
        { label: 'Kaputt', diameter: 20, height: 8, active: true },
        { label: 'Gut', diameter: 18, height: 7, active: false },
      ])
    })

    // The first version saved edited sizes as strings, e.g. "22".
    it('keeps sizes saved as strings', () => {
      stubLocalStorage({
        'vuex/pans': JSON.stringify({
          pans: [{ label: 'Alt', diameter: '22', height: '9.5', active: true }],
          selected: 0,
        }),
      })
      const store = usePansStore()
      store.initialize()
      expect(store.pans[0]).toEqual({ label: 'Alt', diameter: 22, height: 9.5, active: true })
    })
  })
})
