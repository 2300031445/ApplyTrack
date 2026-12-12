import PageHeading from '../components/common/PageHeading.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { dateLabel, initials } from '../utils/data.js';

export default function Settings() {
  const { user } = useAuth();
  return <>
    <PageHeading title="Settings" description="View your ApplyTrack profile." />
    <section className="panel panel-padding profile-card">
      <div className="row"><span className="avatar large">{initials(user.name)}</span><h2>{user.name}</h2></div>
      <dl className="detail-meta"><div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Member since</dt><dd>{dateLabel(user.createdAt)}</dd></div></dl>
    </section>
  </>;
}
