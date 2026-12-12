import { Briefcase, CalendarDays, CheckCircle2 } from 'lucide-react';
import PageHeading from '../components/common/PageHeading.jsx';
import { RequestState } from '../components/common/Feedback.jsx';
import MetricCard from '../components/dashboard/MetricCard.jsx';
import { ActivityChart, Distribution, StatusChart } from '../components/dashboard/Charts.jsx';
import { useRequest } from '../hooks/useRequest.js';
import { dashboardService } from '../services/dashboardService.js';

export default function Analytics() {
  const request = useRequest(dashboardService.analytics);
  return <>
    <PageHeading title="Analytics" description="Review application activity, sources, and interview outcomes." />
    <RequestState request={request}>{data => <>
      <div className="metric-grid overall-grid">
        <MetricCard label="Applications" value={data.overall.applications} icon={Briefcase} />
        <MetricCard label="Total interviews" value={data.overall.interviews} icon={CalendarDays} color="clay" />
        <MetricCard label="Completed interviews" value={data.overall.completedInterviews} icon={CheckCircle2} />
      </div>
      <div className="charts-grid"><StatusChart rows={data.status} /><ActivityChart rows={data.activity} title="Applications over time" /></div>
      <div className="charts-grid"><Distribution title="Employment types" rows={data.employmentTypes} />
        <Distribution title="Application sources" rows={data.sources} accent /></div>
      <section className="panel panel-padding conversion">
        <h2>Interview-to-offer conversion</h2>
        {data.conversion.percentage === null ?
          <p>Unavailable until you mark an interview completed.</p> :
          <><strong>{new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 }).format(data.conversion.percentage / 100)}</strong>
            <p>{data.conversion.numerator} of {data.conversion.denominator} applications with completed interviews received their first recorded offer afterward.</p></>}
        <p className="muted">Each application counts once. The calculation uses the recorded completion time and first recorded Offer status.</p>
      </section>
    </>}</RequestState>
  </>;
}
