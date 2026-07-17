import { useT } from '../i18n'
import ProjectCalculator from '../components/ProjectCalculator'

export default function Calculator() {
  const { t } = useT()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-800">{t('calc.title')}</h1>
        <p className="text-brand-500 mt-1">{t('calc.subtitle')}</p>
      </div>
      <ProjectCalculator />
    </div>
  )
}
