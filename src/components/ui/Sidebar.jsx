import { useEffect, useMemo } from 'react'
import {
  Box,
  Chip,
  Divider,
  Drawer,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  Switch,
  Typography,
} from '@mui/material'
import { useViewerStore } from '../../store/viewerStore'

const drawerWidth = 310

export function Sidebar({ model, diagnostics }) {
  const { visibility, options, togglePart, toggleOption, initialize } = useViewerStore()

  useEffect(() => {
    if (model) initialize(model)
  }, [initialize, model])

  const partSummary = useMemo(() => {
    if (!model) return { total: 0, planks: 0 }
    return {
      total: 2 + model.cabinet.planks.length,
      planks: model.cabinet.planks.length,
    }
  }, [model])

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', p: 1.5 },
      }}
    >
      <Typography variant="h6" sx={{ mb: 0.5 }}>
        Hierarchy
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Wall → Cabinet → Planks
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
        <Chip size="small" label={`Total parts: ${partSummary.total}`} />
        <Chip size="small" label={`Planks: ${partSummary.planks}`} color="primary" />
      </Box>
      <Divider sx={{ mb: 1 }} />

      <List dense disablePadding>
        <ListItem>
          <ListItemText primary={model ? model.wall.name : 'Wall'} secondary={model ? `ID: ${model.wall.id}` : '-'} />
          <Switch checked={visibility.wall} onChange={() => togglePart('wall')} />
        </ListItem>
        <ListItem sx={{ pl: 3 }}>
          <ListItemText primary={model ? model.cabinet.name : 'Cabinet'} secondary={model ? `ID: ${model.cabinet.id}` : '-'} />
          <Switch checked={visibility.cabinet} onChange={() => togglePart('cabinet')} />
        </ListItem>
        {model?.cabinet?.planks.map((plank) => (
          <ListItem key={plank.id} sx={{ pl: 5 }}>
            <ListItemText
              primary={plank.name || plank.id}
              secondary={`${plank.dimensions.join(' × ')} | pos: ${plank.origin.map((v) => v.toFixed(0)).join(', ')}`}
            />
            <Switch
              checked={Boolean(visibility.planks[plank.id])}
              onChange={() => togglePart(plank.id)}
            />
          </ListItem>
        ))}
      </List>

      <Divider sx={{ my: 1 }} />
      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
        Scene options
      </Typography>
      <FormControlLabel
        control={<Switch checked={options.showGrid} onChange={() => toggleOption('showGrid')} />}
        label="Grid helper"
      />
      <FormControlLabel
        control={<Switch checked={options.showAxes} onChange={() => toggleOption('showAxes')} />}
        label="Axes helper"
      />
      <FormControlLabel
        control={
          <Switch checked={options.showBoundingBoxes} onChange={() => toggleOption('showBoundingBoxes')} />
        }
        label="Bounding boxes"
      />
      <FormControlLabel
        control={<Switch checked={options.showLabels} onChange={() => toggleOption('showLabels')} />}
        label="3D labels"
      />
      <FormControlLabel
        control={<Switch checked={options.explodedView} onChange={() => toggleOption('explodedView')} />}
        label="Exploded view"
      />

      <Divider sx={{ my: 1 }} />
      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
        Diagnostics
      </Typography>
      <Typography variant="body2" color="warning.main">
        Warnings: {diagnostics.warnings.length}
      </Typography>
      <Typography variant="body2" color="error.main">
        Errors: {diagnostics.errors.length}
      </Typography>
    </Drawer>
  )
}
