
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Home,
  Users,
  DoorOpen,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
  Plus,
} from "lucide-react";

import "./Dashboard.css";

const statistics = [
  {
    title: "Total Properties",
    value: "12",
    description: "Across your portfolio",
    icon: Building2,
    trend: "+2 this month",
    direction: "up",
  },
  {
    title: "Total Units",
    value: "86",
    description: "Units registered",
    icon: Home,
    trend: "+8 this month",
    direction: "up",
  },
  {
    title: "Occupied Units",
    value: "72",
    description: "Currently occupied",
    icon: Users,
    trend: "83.7% occupancy",
    direction: "up",
  },
  {
    title: "Vacant Units",
    value: "14",
    description: "Available for tenants",
    icon: DoorOpen,
    trend: "16.3% vacancy",
    direction: "down",
  },
];

const activities = [
  {
    title: "New tenant registered",
    description: "A new tenant joined Makuto Apartments",
    time: "10 minutes ago",
    icon: Users,
    type: "success",
  },
  {
    title: "New lease created",
    description: "A lease was created for unit M01",
    time: "1 hour ago",
    icon: Building2,
    type: "info",
  },
  {
    title: "Rent payment received",
    description: "Payment recorded for unit M03",
    time: "3 hours ago",
    icon: Wallet,
    type: "success",
  },
  {
    title: "Lease approaching expiry",
    description: "A tenant's lease requires attention",
    time: "Yesterday",
    icon: Clock,
    type: "warning",
  },
];

const payments = [
  {
    tenant: "Robai Nambuye",
    property: "Makuto Apartments",
    unit: "M01",
    amount: "KES 9,000",
    status: "Paid",
  },
  {
    tenant: "John Mwangi",
    property: "Green View Apartments",
    unit: "G04",
    amount: "KES 12,000",
    status: "Pending",
  },
  {
    tenant: "Mary Atieno",
    property: "Makuto Apartments",
    unit: "M03",
    amount: "KES 9,000",
    status: "Paid",
  },
  {
    tenant: "Peter Otieno",
    property: "Sunrise Homes",
    unit: "S02",
    amount: "KES 10,000",
    status: "Overdue",
  },
];

function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard">
      {/* Welcome section */}
      <section className="dashboard-welcome">
        <div>
          <h2>Good afternoon, Account User 👋</h2>
          <p>
            Here's an overview of what's happening with your properties.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-primary-button"
          onClick={() => navigate("/properties/add")}
        >
          <Plus size={17} />
          Add Property
        </button>
      </section>

      {/* Statistics */}
      <section className="dashboard-statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                <span className="stat-trend">
                  {stat.direction === "up" ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}
                  {stat.trend}
                </span>
              </div>

              <p className="stat-title">{stat.title}</p>
              <h3>{stat.value}</h3>
              <p className="stat-description">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Financial and occupancy overview */}
      <section className="dashboard-overview-grid">
        <div className="dashboard-panel rent-panel">
          <div className="panel-heading">
            <div>
              <h3>Rent Overview</h3>
              <p>Your monthly rental income summary</p>
            </div>

            <span className="panel-period">This month</span>
          </div>

          <div className="rent-total">
            <div>
              <span>Total Collected</span>
              <h2>KES 684,000</h2>
            </div>

            <div className="rent-growth">
              <ArrowUpRight size={16} />
              8.4%
            </div>
          </div>

          <div className="rent-progress">
            <div className="progress-label">
              <span>Collection progress</span>
              <strong>79.5%</strong>
            </div>

            <div className="progress-track">
              <div className="progress-fill" />
            </div>
          </div>

          <div className="rent-breakdown">
            <div>
              <span className="breakdown-dot collected-dot" />
              <span>Collected</span>
              <strong>KES 684,000</strong>
            </div>

            <div>
              <span className="breakdown-dot outstanding-dot" />
              <span>Outstanding</span>
              <strong>KES 176,000</strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel occupancy-panel">
          <div className="panel-heading">
            <div>
              <h3>Occupancy Overview</h3>
              <p>Unit availability across properties</p>
            </div>
          </div>

          <div className="occupancy-content">
            <div className="occupancy-circle">
              <div className="occupancy-circle-inner">
                <strong>83.7%</strong>
                <span>Occupied</span>
              </div>
            </div>

            <div className="occupancy-legend">
              <div>
                <span className="breakdown-dot occupied-dot" />
                <span>Occupied</span>
                <strong>72</strong>
              </div>

              <div>
                <span className="breakdown-dot vacant-dot" />
                <span>Vacant</span>
                <strong>14</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Activity and payments */}
      <section className="dashboard-bottom-grid">
        <div className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activities</h3>
              <p>Latest updates from your properties</p>
            </div>

            <button type="button" className="panel-text-button">
              View all
            </button>
          </div>

          <div className="activity-list">
            {activities.map((activity, index) => {
              const Icon = activity.icon;

              return (
                <div className="activity-item" key={index}>
                  <div className={`activity-icon ${activity.type}`}>
                    <Icon size={18} />
                  </div>

                  <div className="activity-details">
                    <strong>{activity.title}</strong>
                    <p>{activity.description}</p>
                    <span>{activity.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dashboard-panel payments-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Payments</h3>
              <p>Latest rental payment records</p>
            </div>

            <button type="button" className="panel-text-button">
              View all
            </button>
          </div>

          <div className="payments-list">
            {payments.map((payment, index) => (
              <div className="payment-item" key={index}>
                <div className="payment-avatar">
                  {payment.tenant
                    .split(" ")
                    .map((name) => name[0])
                    .join("")}
                </div>

                <div className="payment-details">
                  <strong>{payment.tenant}</strong>
                  <span>
                    {payment.property} · Unit {payment.unit}
                  </span>
                </div>

                <div className="payment-amount">
                  <strong>{payment.amount}</strong>

                  <span
                    className={`payment-status ${payment.status.toLowerCase()}`}
                  >
                    {payment.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="dashboard-disclaimer">
        Dashboard figures are illustrative sample data and are not
        connected to live property records yet.
      </p>
    </div>
  );
}

export default Dashboard;
