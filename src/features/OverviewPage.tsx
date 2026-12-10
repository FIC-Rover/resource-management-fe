import { Icon } from '../components/Icon'
import { Avatar, EmptyState } from '../components/ui'
import type { Department, Project, User, View } from '../types'

export function OverviewPage({ departments, projects, users, navigate }: {
  departments: Department[]
  projects: Project[]
  users: User[]
  navigate: (view: View) => void
}) {
  const largestDepartments = departments
    .map((department) => ({
      ...department,
      count: users.filter((user) => user.departmentId === department.id).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
  const max = Math.max(1, ...largestDepartments.map((department) => department.count))
  const recentUsers = users.slice(-5).reverse()
  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">KHÔNG GIAN LÀM VIỆC</span>
        <h1>Tổng quan</h1>
        <p>Một góc nhìn rõ ràng để bắt đầu ngày làm việc.</p>
      </div>
      <span className="workspace-pill">
        <span className="dot" />
        FIC Workspace
      </span>
    </div>
    <section className="welcome-banner">
      <div className="welcome-content">
        <span className="banner-label">
          <Icon name="leaf" size={15} />
          GẮN KẾT ĐỘI NGŨ, MỞ LỐI TƯƠNG LAI
        </span>
        <h2>
          Con người là khởi đầu.
          <br />
          Kết nối tạo khác biệt.
        </h2>
        <p>
          Quản lý nhân sự, phòng ban và dự án
          <br className="desktop-break" />
          trong một không gian gọn gàng.
        </p>
        <button className="button dark" onClick={() => navigate('users')}>
          Khám phá đội ngũ
          <Icon name="arrow" size={17} />
        </button>
      </div>
      <div className="banner-art" aria-hidden="true">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="art-tile art-main">
          <Icon name="users" size={48} />
          <span>Better together.</span>
        </div>
        <div className="art-tile art-small art-building">
          <Icon name="building" size={28} />
        </div>
        <div className="art-tile art-small art-folder">
          <Icon name="folder" size={28} />
        </div>
        <span className="art-spark spark-one">✦</span>
        <span className="art-spark spark-two">✦</span>
        <span className="art-dot" />
      </div>
    </section>
    <div className="stats-grid">{([
      { title: 'Tổng nhân sự', value: users.length, icon: 'users', view: 'users', caption: 'Những con người làm nên đội ngũ' },
      { title: 'Phòng ban', value: departments.length, icon: 'building', view: 'departments', caption: 'Cùng kết nối, cùng phát triển' },
      { title: 'Dự án', value: projects.length, icon: 'folder', view: 'projects', caption: 'Không gian cho những ý tưởng' },
    ] as const).map((stat) => <button
      className="stat-card"
      key={stat.view}
      onClick={() => navigate(stat.view)}
    >
      <div className="stat-top">
        <span>{stat.title}</span>
        <span className="stat-icon">
          <Icon name={stat.icon} />
        </span>
      </div>
      <strong>{stat.value.toLocaleString('vi-VN')}</strong>
      <div className="stat-bottom">
        <span>{stat.caption}</span>
        <Icon name="arrow" size={17} />
      </div>
    </button>)}</div>
    <div className="overview-grid">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Phân bổ nhân sự</h2>
            <p>Đội ngũ theo từng phòng ban</p>
          </div>
          <button className="text-button" onClick={() => navigate('departments')}>
            Xem tất cả
            <Icon name="arrow" size={16} />
          </button>
        </div>
        {largestDepartments.length ? <div className="department-chart">{largestDepartments.map((department, index) => <div className="chart-row" key={department.id}>
          <span className="chart-number">
            0
            {index + 1}
          </span>
          <div>
            <div className="chart-label">
              <span>{department.name}</span>
              <strong>
                {department.count}{' '}
                <small>nhân sự</small>
              </strong>
            </div>
            <div className="chart-track">
              <span style={{ width: `${(department.count / max) * 100}%` }} />
            </div>
          </div>
        </div>)}</div> : <EmptyState
          icon="building"
          title="Bắt đầu từ phòng ban"
          description="Tạo phòng ban đầu tiên để xây dựng tổ chức."
          action={<button className="button mint small" onClick={() => navigate('departments')}>
            Tạo phòng ban
            <Icon name="plus" size={16} />
          </button>}
        />}
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Thành viên mới</h2>
            <p>Những gương mặt trong đội ngũ</p>
          </div>
          <button
            className="icon-button"
            aria-label="Xem tất cả nhân sự"
            onClick={() => navigate('users')}
          >
            <Icon name="arrow" size={18} />
          </button>
        </div>
        {recentUsers.length ? <div className="recent-users">{recentUsers.map((user) => <div key={user.id}>
          <Avatar name={user.fullName} id={user.id} />
          <span>
            <strong>{user.fullName}</strong>
            <small>{departments.find((department) => department.id === user.departmentId)?.name}</small>
          </span>
          <Icon name="users" size={16} />
        </div>)}</div> : <EmptyState
          icon="users"
          title="Đội ngũ đang chờ bạn"
          description="Thêm thành viên đầu tiên để bắt đầu hành trình."
        />}
      </section>
    </div>
    <div className="overview-footnote">
      <Icon name="leaf" size={16} />
      <span>Một nơi để quản lý. Nhiều cơ hội để cùng phát triển.</span>
    </div>
  </>
}
