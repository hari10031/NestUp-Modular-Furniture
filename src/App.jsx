import { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  CssBaseline,
  Divider,
  Paper,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material'
import { Sidebar } from './components/ui/Sidebar'
import { DiagnosticsPanel } from './components/ui/DiagnosticsPanel'
import { Scene } from './components/scene/Scene'
import { parseCsvHierarchy } from './data/parseHierarchy'

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0b1020',
      paper: '#11192f',
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', Roboto, sans-serif",
  },
})

function App() {
  const [csvText, setCsvText] = useState('')
  const [fileName, setFileName] = useState('')

  const parseResult = useMemo(() => parseCsvHierarchy(csvText), [csvText])

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    const text = await file.text()
    setCsvText(text)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar model={parseResult.model} diagnostics={parseResult.diagnostics} />
        <Divider orientation="vertical" flexItem />
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Cabinet Engineering 3D Viewer
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Upload CSV with Level 0/1/2 rows to render hierarchy
            </Typography>
            <Box sx={{ mt: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
              <Button component="label" variant="contained" size="small">
                Upload CSV
                <input hidden type="file" accept=".csv,text/csv" onChange={handleFileUpload} />
              </Button>
              <Typography variant="body2" color="text.secondary">
                {fileName || 'No file selected'}
              </Typography>
            </Box>
          </Box>
          {!csvText && (
            <Paper sx={{ m: 2, p: 2, bgcolor: 'background.paper' }}>
              <Typography variant="subtitle2" sx={{ mb: 0.75 }}>
                CSV format
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                Entity Name,Level,Material,LenX,LenY,LenZ,X,Y,Z,plank_id
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                MBR Wall 4,0,,540mm,5387mm,2884mm,18230mm,-347mm,0mm,
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                Shoerack,1,,1000mm,276mm,700mm,540mm,0mm,0mm,
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                back plank 1,2,inner,1362mm,10mm,390mm,0mm,440mm,110mm,1
              </Typography>
            </Paper>
          )}
          {csvText && (parseResult.error || parseResult.diagnostics.errors.length > 0) && (
            <Alert severity="error" sx={{ m: 2 }}>
              {parseResult.error ??
                `Data validation found ${parseResult.diagnostics.errors.length} error(s). See diagnostics panel.`}
            </Alert>
          )}
          <Box sx={{ flex: 1, minHeight: 320 }}>
            {csvText && !parseResult.error && parseResult.model && (
              <Scene model={parseResult.model} />
            )}
          </Box>
          <DiagnosticsPanel diagnostics={parseResult.diagnostics} />
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default App
