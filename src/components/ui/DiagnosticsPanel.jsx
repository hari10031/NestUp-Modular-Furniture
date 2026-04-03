import { Accordion, AccordionDetails, AccordionSummary, Box, Chip, Typography } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'

export function DiagnosticsPanel({ diagnostics }) {
  const hasWarnings = diagnostics.warnings.length > 0
  const hasErrors = diagnostics.errors.length > 0

  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', px: 2, py: 1, bgcolor: 'background.paper' }}>
      <Accordion disableGutters elevation={0} sx={{ bgcolor: 'transparent' }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2" sx={{ mr: 1 }}>
            Validation & Collision Diagnostics
          </Typography>
          <Chip size="small" label={`Warnings: ${diagnostics.warnings.length}`} color={hasWarnings ? 'warning' : 'default'} sx={{ mr: 0.75 }} />
          <Chip size="small" label={`Errors: ${diagnostics.errors.length}`} color={hasErrors ? 'error' : 'default'} />
        </AccordionSummary>
        <AccordionDetails>
          {!hasWarnings && !hasErrors && (
            <Typography variant="body2" color="success.main">
              No data quality issues detected.
            </Typography>
          )}
          {diagnostics.warnings.map((warning) => (
            <Typography key={warning} variant="body2" color="warning.main">
              • {warning}
            </Typography>
          ))}
          {diagnostics.errors.map((error) => (
            <Typography key={error} variant="body2" color="error.main">
              • {error}
            </Typography>
          ))}
        </AccordionDetails>
      </Accordion>
    </Box>
  )
}
