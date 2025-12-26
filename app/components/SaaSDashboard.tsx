'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Activity, 
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Filter,
  Download,
  ArrowLeft
} from 'lucide-react';

interface SaaSDashboardProps {
  onBackToHome?: () => void;
}

export function SaaSDashboard({ onBackToHome }: SaaSDashboardProps) {
  const [agentType, setAgentType] = useState<string | null>(null);
  const [metrics, setMetrics] = useState({
    revenue: 45280,
    users: 12847,
    conversion: 3.2,
    churn: 2.1
  });

  const [chartData, setChartData] = useState([
    { month: 'Jan', revenue: 32000, users: 8500 },
    { month: 'Feb', revenue: 38000, users: 9200 },
    { month: 'Mar', revenue: 42000, users: 10100 },
    { month: 'Apr', revenue: 45280, users: 12847 }
  ]);

  // Generate stars for background
  const stars = Array.from({ length: 200 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    opacity: Math.random() * 0.8 + 0.2
  }));

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        revenue: prev.revenue + Math.floor(Math.random() * 100 - 50),
        users: prev.users + Math.floor(Math.random() * 10 - 5),
        conversion: +(prev.conversion + (Math.random() * 0.2 - 0.1)).toFixed(1),
        churn: +(prev.churn + (Math.random() * 0.1 - 0.05)).toFixed(1)
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const MetricCard = ({ title, value, change, icon: Icon, prefix = '', suffix = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 border border-[#00C2FF]/20 hover:border-[#00C2FF]/60 transition-all duration-500 hover:shadow-[0_0_30px_rgba(0,194,255,0.3)] hover:scale-105"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#00C2FF]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      <div className="relative">
        <div className="flex items-center justify-between mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-[#00C2FF]/20 to-[#72D4FF]/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <Icon className="w-8 h-8 text-[#00C2FF]" />
          </div>
          <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold ${
            change >= 0 ? 'bg-green-500/20 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 'bg-red-500/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
          }`}>
            {change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {Math.abs(change)}%
          </div>
        </div>
        <h3 className="text-[#C5D0DA] text-lg mb-2 font-['Montserrat',sans-serif]">{title}</h3>
        <p className="text-white text-4xl font-bold font-['Montserrat',sans-serif] tracking-tight">
          {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
        </p>
      </div>
    </motion.div>
  );

  const ActivityItem = ({ user, action, time, amount }) => (
    <div className="flex items-center justify-between py-3 border-b border-white/[0.05] last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-[#00C2FF] to-[#72D4FF] rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">{user[0]}</span>
        </div>
        <div>
          <p className="text-white text-sm">{user}</p>
          <p className="text-white/60 text-xs">{action}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-[#00C2FF] text-sm font-semibold">{amount}</p>
        <p className="text-white/60 text-xs">{time}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Starfield Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity
            }}
          />
        ))}
      </div>

      {/* Background Glow Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-[#00C2FF] opacity-[0.03] blur-[200px] rounded-full"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#72D4FF] opacity-[0.02] blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10 p-8">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          onClick={onBackToHome}
          className="group inline-flex items-center gap-2 px-6 py-3 bg-white/[0.05] backdrop-blur-xl rounded-full border border-white/[0.1] hover:border-[#00C2FF]/50 hover:bg-white/[0.08] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,194,255,0.2)] mb-12"
        >
          <ArrowLeft className="w-5 h-5 text-[#00C2FF] group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="text-white group-hover:text-[#00C2FF] transition-colors duration-300">
            Back to Home
          </span>
        </motion.button>

        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center mb-16"
        >
          <h1 className="text-7xl text-white font-bold mb-6 font-['Montserrat',sans-serif] tracking-tight">
            Analytics Dashboard
          </h1>
          <p className="text-[#C5D0DA] text-xl max-w-2xl mx-auto leading-relaxed font-['Montserrat',sans-serif]">
            Real-time insights for your SaaS business powered by AI
          </p>
        </motion.div>

        {/* Agent Detector Input */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="max-w-3xl mx-auto mb-16"
        >
          <div className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-6 border border-[#00C2FF]/20">
            <input
              type="text"
              placeholder="What would you like to create? (e.g., Build a todo app or Write a blog post)"
              className="w-full bg-transparent text-white placeholder:text-white/40 outline-none text-lg"
              onKeyDown={async (e) => {
                if (e.key === 'Enter' && e.currentTarget.value) {
                  const prompt = e.currentTarget.value;
                  e.currentTarget.value = 'Detecting agent...';
                  e.currentTarget.disabled = true;
                  setAgentType(null);
                  
                  try {
                    const res = await fetch('/api/detect-agent', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ prompt })
                    });
                    const data = await res.json();
                    setAgentType(data.agentType);
                    
                    if (data.agentType === 'coding') {
                      alert('Coding agent is not available yet. Coming soon!');
                    }
                  } catch (err) {
                    setAgentType('error');
                  } finally {
                    e.currentTarget.value = '';
                    e.currentTarget.disabled = false;
                  }
                }
              }}
            />
          </div>
          {agentType && agentType !== 'error' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 text-center"
            >
              <div className={`inline-flex items-center gap-3 px-8 py-4 rounded-2xl ${
                agentType === 'coding' 
                  ? 'bg-gradient-to-r from-[#00C2FF]/20 to-[#72D4FF]/20 border border-[#00C2FF]/50' 
                  : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/50'
              }`}>
                <span className="text-3xl font-bold text-white uppercase tracking-wider">
                  {agentType} Agent
                </span>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16 max-w-7xl mx-auto">
          <MetricCard
            title="Monthly Revenue"
            value={metrics.revenue}
            change={12.5}
            icon={DollarSign}
            prefix="$"
          />
          <MetricCard
            title="Active Users"
            value={metrics.users}
            change={8.2}
            icon={Users}
          />
          <MetricCard
            title="Conversion Rate"
            value={metrics.conversion}
            change={-2.1}
            icon={TrendingUp}
            suffix="%"
          />
          <MetricCard
            title="Churn Rate"
            value={metrics.churn}
            change={-5.3}
            icon={Activity}
            suffix="%"
          />
        </div>

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-16">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="lg:col-span-2 bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 border border-[#00C2FF]/20 hover:border-[#00C2FF]/40 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,194,255,0.2)]"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-white text-3xl font-bold font-['Montserrat',sans-serif]">Revenue Trend</h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-[#00C2FF] rounded-full"></div>
                  <span className="text-white/60 text-sm">Revenue</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-[#72D4FF] rounded-full"></div>
                  <span className="text-white/60 text-sm">Users</span>
                </div>
              </div>
            </div>
            
            {/* Simple Bar Chart */}
            <div className="h-64 flex items-end justify-between gap-4">
              {chartData.map((data, index) => (
                <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col gap-1">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(data.revenue / 50000) * 200}px` }}
                      transition={{ delay: index * 0.1, duration: 0.8 }}
                      className="w-full bg-gradient-to-t from-[#00C2FF] to-[#72D4FF] rounded-t-lg"
                    />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(data.users / 15000) * 100}px` }}
                      transition={{ delay: index * 0.1 + 0.2, duration: 0.8 }}
                      className="w-full bg-gradient-to-t from-[#72D4FF]/60 to-[#00C2FF]/60 rounded-t-lg"
                    />
                  </div>
                  <span className="text-white/60 text-sm">{data.month}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 border border-[#00C2FF]/20 hover:border-[#00C2FF]/40 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,194,255,0.2)]"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-white text-3xl font-bold font-['Montserrat',sans-serif]">Recent Activity</h3>
              <Eye className="w-5 h-5 text-white/60" />
            </div>
            
            <div className="space-y-1">
              <ActivityItem
                user="Sarah Chen"
                action="Upgraded to Pro"
                time="2 min ago"
                amount="+$29/mo"
              />
              <ActivityItem
                user="Mike Johnson"
                action="New signup"
                time="5 min ago"
                amount="Free trial"
              />
              <ActivityItem
                user="Emma Davis"
                action="Cancelled subscription"
                time="12 min ago"
                amount="-$19/mo"
              />
              <ActivityItem
                user="Alex Kim"
                action="Upgraded to Enterprise"
                time="18 min ago"
                amount="+$99/mo"
              />
              <ActivityItem
                user="Lisa Wang"
                action="New signup"
                time="25 min ago"
                amount="Free trial"
              />
            </div>
          </motion.div>
        </div>

        {/* Glowing Logo Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="flex items-center justify-center mb-16"
        >
          <div className="relative">
            <div className="absolute inset-0 blur-2xl opacity-50">
              <img 
                src="/a8ebb5d0-c7bb-4ad8-8664-ad82ec6d1aa0.png"
                alt=""
                className="w-32 h-32 object-contain"
              />
            </div>
            <img 
              src="/a8ebb5d0-c7bb-4ad8-8664-ad82ec6d1aa0.png"
              alt="Infinall Logo"
              className="relative w-32 h-32 object-contain drop-shadow-[0_0_25px_rgba(0,194,255,0.9)]"
            />
          </div>
        </motion.div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 border border-[#00C2FF]/20 hover:border-[#00C2FF]/40 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,194,255,0.2)]"
          >
            <h3 className="text-white text-2xl font-bold font-['Montserrat',sans-serif] mb-6">Top Performing Features</h3>
            <div className="space-y-3">
              {[
                { name: 'AI Analytics', usage: 89 },
                { name: 'Custom Reports', usage: 76 },
                { name: 'Team Collaboration', usage: 68 },
                { name: 'API Integration', usage: 54 }
              ].map((feature, index) => (
                <div key={feature.name} className="flex items-center justify-between">
                  <span className="text-white/80 text-sm">{feature.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-white/[0.1] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${feature.usage}%` }}
                        transition={{ delay: 0.8 + index * 0.1, duration: 0.8 }}
                        className="h-full bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] rounded-full"
                      />
                    </div>
                    <span className="text-[#00C2FF] text-sm font-semibold">{feature.usage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
            className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 border border-[#00C2FF]/20 hover:border-[#00C2FF]/40 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,194,255,0.2)]"
          >
            <h3 className="text-white text-2xl font-bold font-['Montserrat',sans-serif] mb-6">Geographic Distribution</h3>
            <div className="space-y-3">
              {[
                { country: 'United States', percentage: 45 },
                { country: 'United Kingdom', percentage: 18 },
                { country: 'Germany', percentage: 12 },
                { country: 'Canada', percentage: 8 },
                { country: 'Others', percentage: 17 }
              ].map((geo, index) => (
                <div key={geo.country} className="flex items-center justify-between">
                  <span className="text-white/80 text-sm">{geo.country}</span>
                  <span className="text-[#00C2FF] text-sm font-semibold">{geo.percentage}%</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6 }}
            className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 border border-[#00C2FF]/20 hover:border-[#00C2FF]/40 transition-all duration-500 hover:shadow-[0_0_40px_rgba(0,194,255,0.2)]"
          >
            <h3 className="text-white text-2xl font-bold font-['Montserrat',sans-serif] mb-6">System Status</h3>
            <div className="space-y-4">
              {[
                { service: 'API Gateway', status: 'Operational', uptime: '99.9%' },
                { service: 'Database', status: 'Operational', uptime: '99.8%' },
                { service: 'CDN', status: 'Operational', uptime: '100%' },
                { service: 'Analytics', status: 'Operational', uptime: '99.7%' }
              ].map((service) => (
                <div key={service.service} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-white/80 text-sm">{service.service}</span>
                  </div>
                  <span className="text-green-400 text-sm">{service.uptime}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}