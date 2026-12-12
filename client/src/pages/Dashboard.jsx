import { Briefcase, CalendarDays, ClipboardList, Clock3, Plus, Trophy, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeading from '../components/common/PageHeading.jsx';
import { EmptyState, RequestState } from '../components/common/Feedback.jsx';
import ApplicationTable from '../components/applications/ApplicationTable.jsx';
import InterviewCard from '../components/interviews/InterviewCard.jsx';
import MetricCard from '../components/dashboard/MetricCard.jsx';
import { ActivityChart, StatusChart } from '../components/dashboard/Charts.jsx';
import { dashboardService } from '../services/dashboardService.js';
import { useRequest } from '../hooks/useRequest.js';

const metrics = [
  ['total', 'Total applications', Briefcase, 'green'], ['inProgress', 'In progress', Clock3, 'green'],
  ['upcoming', 'Upcoming interviews', CalendarDays, 'clay'], ['offers', 'Offers received', Trophy, 'green'],
  ['rejected', 'Rejected applications', XCircle, 'red'], ['assessment', 'Assessment stage', ClipboardList, 'purple']
];

export default function Dashboard() {
  const { user } = useAuth();
  const request = useRequest(dashboardService.stats);
  const add = <Link className="button primary" to="/applications/new"><Plus size={18} />Add application</Link>;
  return <>
    <PageHeading title="Dashboard" description={`Welcome, ${user.name.split(/\s+/)[0]}. Here’s your job search overview.`} actions={add} />
    <RequestState request={request}>{data => <>
      <div className="metric-grid">{metrics.map(([key, label, icon, color]) =>
        <MetricCard key={key} label={label} value={data.metrics[key]} icon={icon} color={color} />)}</div>
      <div className="charts-grid"><StatusChart rows={data.status} /><ActivityChart rows={data.activity} /></div>
      <div className="dashboard-bottom">
        <section className="panel dashboard-table">
          <div className="section-heading panel-heading"><h2>Recent applications</h2><Link to="/applications">View all</Link></div>
          {data.recentApplications.length ? <ApplicationTable items={data.recentApplications} />
            : <EmptyState title="No applications yet" description="Add an application to start tracking your progress." />}
        </section>
        <section className="panel panel-padding dashboard-interviews">
          <div className="section-heading"><h2>Upcoming interviews</h2><Link to="/interviews">View all</Link></div>
          {data.upcomingInterviews.length ? data.upcomingInterviews.map(item =>
            <InterviewCard key={item._id} item={item} compact />) : <EmptyState icon={CalendarDays} title="No upcoming interviews" />}
        </section>
      </div>
    </>}</RequestState>
  </>;
}
