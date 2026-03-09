import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  zh: {
    translation: {
      common: {
        login: "登录",
        logout: "退出登录",
        submit: "提交",
        cancel: "取消",
        delete: "删除",
        edit: "编辑",
        save: "保存",
        search: "搜索",
        loading: "加载中...",
        success: "成功",
        error: "错误",
        confirm: "确认",
        actions: "操作",
        filter: "筛选",
        all: "全部"
      },
      auth: {
        email: "邮箱",
        password: "密码",
        loginTitle: "管理员登录"
      },
      admin: {
        dashboard: "控制台",
        users: "用户管理",
        domains: "域名管理",
        pendingDomains: "待审核域名",
        cloudflare: "Cloudflare设置",
        approve: "通过",
        reject: "拒绝",
        totalUsers: "总用户数",
        totalDomains: "总域名数",
        pendingCount: "待审核",
        loginAs: "代理登录",
        overview: "子域名管理系统概览",
        registeredAccounts: "注册账户",
        totalSubdomains: "总子域名数",
        awaitingReview: "等待审核",
        quickStats: "快速统计",
        quickActions: "快速操作",
        approvalRate: "通过率",
        activeUsers: "活跃用户",
        domainsPerUser: "人均域名",
        reviewPendingDomains: "审核待处理域名",
        waitingForApproval: "等待审核",
        manageUsers: "管理用户",
        registeredUsers: "注册用户",
        cloudflareSettings: "Cloudflare设置",
        configureDNSIntegration: "配置DNS集成",
        allCaughtUp: "全部处理完毕！",
        noPendingApplications: "当前没有待审核的域名申请",
        applicationsAwaiting: "个申请等待审核",
        user: "用户",
        applied: "申请时间",
        approveDomain: "批准域名申请",
        cloudflareZone: "Cloudflare区域",
        skipDNSCreation: "跳过DNS创建",
        selectZone: "选择一个区域以自动创建DNS记录",
        recordContent: "记录内容",
        approveAndCreateDNS: "批准并创建DNS",
        approveDomainOnly: "仅批准域名",
        noPendingFound: "未找到匹配的申请",
        searchByDomain: "按域名、用户名或邮箱搜索...",
        showingResults: "显示",
        results: "条结果",
        cardView: "卡片视图",
        listView: "列表视图"
      },
      domain: {
        status: "状态",
        pending: "待审核",
        approved: "已通过",
        rejected: "已拒绝",
        domainName: "域名"
      },
      navigation: {
        dashboard: "控制台",
        users: "用户",
        domains: "域名",
        cloudflare: "Cloudflare",
        pendingDomains: "待审核"
      },
      messages: {
        saveSuccess: "保存成功",
        saveFailed: "保存失败",
        deleteSuccess: "删除成功",
        deleteFailed: "删除失败"
      },
      reserved: {
        title: "保留前缀",
        description: "管理不允许用户注册的域名前缀",
        addNew: "添加新的保留前缀",
        prefix: "前缀",
        reason: "原因",
        reasonPlaceholder: "系统保留",
        add: "添加",
        list: "保留前缀列表",
        empty: "暂无保留前缀",
        createdAt: "创建时间",
        deleteConfirm: "确定要删除此保留前缀吗？",
        prefixRequired: "前缀不能为空",
        tableCreationFailed: "自动创建表失败，请联系管理员"
      }
    }
  },
  en: {
    translation: {
      common: {
        login: "Login",
        logout: "Logout",
        submit: "Submit",
        cancel: "Cancel",
        delete: "Delete",
        edit: "Edit",
        save: "Save",
        search: "Search",
        loading: "Loading...",
        success: "Success",
        error: "Error",
        confirm: "Confirm",
        actions: "Actions",
        filter: "Filter",
        all: "All"
      },
      auth: {
        email: "Email",
        password: "Password",
        loginTitle: "Admin Login"
      },
      admin: {
        dashboard: "Dashboard",
        users: "User Management",
        domains: "Domain Management",
        pendingDomains: "Pending Domains",
        cloudflare: "Cloudflare Settings",
        approve: "Approve",
        reject: "Reject",
        totalUsers: "Total Users",
        totalDomains: "Total Domains",
        pendingCount: "Pending",
        loginAs: "Login As",
        overview: "Overview of your subdomain management system",
        registeredAccounts: "Registered accounts",
        totalSubdomains: "Total subdomains",
        awaitingReview: "Awaiting review",
        quickStats: "Quick Stats",
        quickActions: "Quick Actions",
        approvalRate: "Approval Rate",
        activeUsers: "Active Users",
        domainsPerUser: "Domains per User",
        reviewPendingDomains: "Review Pending Domains",
        waitingForApproval: "waiting for approval",
        manageUsers: "Manage Users",
        registeredUsers: "registered users",
        cloudflareSettings: "Cloudflare Settings",
        configureDNSIntegration: "Configure DNS integration",
        allCaughtUp: "All caught up!",
        noPendingApplications: "No pending domain applications at the moment",
        applicationsAwaiting: "applications awaiting review",
        user: "User",
        applied: "Applied",
        approveDomain: "Approve Domain Application",
        cloudflareZone: "Cloudflare Zone",
        skipDNSCreation: "Skip DNS creation",
        selectZone: "Select a zone to automatically create DNS record",
        recordContent: "Record Content",
        approveAndCreateDNS: "Approve & Create DNS",
        approveDomainOnly: "Approve Domain",
        noPendingFound: "No applications found matching your search",
        searchByDomain: "Search by domain, username, or email...",
        showingResults: "Showing",
        results: "results",
        cardView: "Card View",
        listView: "List View"
      },
      domain: {
        status: "Status",
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected",
        domainName: "Domain Name"
      },
      navigation: {
        dashboard: "Dashboard",
        users: "Users",
        domains: "Domains",
        cloudflare: "Cloudflare",
        pendingDomains: "Pending"
      },
      messages: {
        saveSuccess: "Saved successfully",
        saveFailed: "Failed to save",
        deleteSuccess: "Deleted successfully",
        deleteFailed: "Failed to delete"
      },
      reserved: {
        title: "Reserved Prefixes",
        description: "Manage domain prefixes that users cannot register",
        addNew: "Add New Reserved Prefix",
        prefix: "Prefix",
        reason: "Reason",
        reasonPlaceholder: "System reserved",
        add: "Add",
        list: "Reserved Prefixes List",
        empty: "No reserved prefixes",
        createdAt: "Created At",
        deleteConfirm: "Are you sure you want to delete this reserved prefix?",
        prefixRequired: "Prefix is required",
        tableCreationFailed: "Failed to auto-create table, please contact administrator"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'zh',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
