import { create } from 'zustand'

export const useViewerStore = create((set, get) => ({
  visibility: {
    wall: true,
    cabinet: true,
    planks: {},
  },
  hoveredPart: null,
  options: {
    showGrid: true,
    showAxes: true,
    showBoundingBoxes: false,
    showLabels: true,
    explodedView: false,
  },

  initialize(model) {
    const plankVisibility = {}
    model.cabinet.planks.forEach((plank) => {
      plankVisibility[plank.id] = true
    })
    set({
      visibility: {
        wall: true,
        cabinet: true,
        planks: plankVisibility,
      },
    })
  },

  togglePart(id) {
    const state = get()
    if (id === 'wall' || id === 'cabinet') {
      set({
        visibility: {
          ...state.visibility,
          [id]: !state.visibility[id],
        },
      })
      return
    }

    set({
      visibility: {
        ...state.visibility,
        planks: {
          ...state.visibility.planks,
          [id]: !state.visibility.planks[id],
        },
      },
    })
  },

  setHoveredPart(part) {
    set({ hoveredPart: part })
  },

  toggleOption(option) {
    const state = get()
    set({
      options: {
        ...state.options,
        [option]: !state.options[option],
      },
    })
  },
}))
