import { SegmentedControl } from '../../components/SegmentedControl'
import type { Units } from '../../lib/units'

export function UnitSettings({ units, onChange }: { units: Units; onChange: (units: Units) => void }) {
  return (
    <div className="flex gap-2">
      <SegmentedControl
        legend="Temperature unit"
        value={units.temperature}
        options={[
          { value: 'celsius', label: '°C', name: 'Celsius' },
          { value: 'fahrenheit', label: '°F', name: 'Fahrenheit' },
        ]}
        onChange={(temperature) => onChange({ ...units, temperature })}
      />
      <SegmentedControl
        legend="Wind speed unit"
        value={units.wind}
        options={[
          { value: 'kmh', label: 'km/h', name: 'Kilometres per hour' },
          { value: 'mph', label: 'mph', name: 'Miles per hour' },
        ]}
        onChange={(wind) => onChange({ ...units, wind })}
      />
    </div>
  )
}
