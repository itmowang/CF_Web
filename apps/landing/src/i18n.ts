import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  zh: {
    translation: {
      hero: {
        title: "免费的互联网服务",
        subtitle: "为开发者和创作者提供专业的域名与邮件解决方案",
        getStarted: "立即开始",
        learnMore: "了解更多"
      },
      services: {
        title: "我们的服务",
        subtitle: "选择适合你的服务，开始你的在线之旅",
        domain: {
          title: "二级域名管理",
          description: "免费申请和管理你的专属二级域名，支持自定义DNS记录",
          features: ["免费申请", "自定义DNS", "即时生效", "稳定可靠"],
          status: "正在运行",
          action: "进入服务"
        },
        email: {
          title: "邮件转发服务",
          description: "将你的域名邮箱转发到任意邮箱，保护隐私的同时享受专业邮箱",
          features: ["隐私保护", "无限转发", "垃圾过滤", "即时送达"],
          status: "开发中",
          action: "敬请期待"
        }
      },
      features: {
        title: "为什么选择我们",
        free: {
          title: "完全免费",
          description: "所有服务永久免费，无隐藏费用"
        },
        fast: {
          title: "快速部署",
          description: "基于Cloudflare，全球CDN加速"
        },
        secure: {
          title: "安全可靠",
          description: "企业级安全保障，数据加密传输"
        },
        support: {
          title: "技术支持",
          description: "活跃的社区和专业的技术支持"
        }
      },
      stats: {
        users: "注册用户",
        domains: "托管域名",
        uptime: "服务可用性",
        countries: "服务国家"
      },
      cta: {
        title: "准备好开始了吗？",
        subtitle: "立即注册，免费使用所有服务",
        button: "免费注册"
      },
      footer: {
        description: "为开发者和创作者提供免费的互联网基础服务",
        services: "服务",
        support: "支持",
        legal: "法律",
        domain: "域名管理",
        email: "邮件转发",
        docs: "文档",
        api: "API",
        status: "服务状态",
        terms: "服务条款",
        privacy: "隐私政策"
      }
    }
  },
  en: {
    translation: {
      hero: {
        title: "Free Internet Services",
        subtitle: "Professional domain and email solutions for developers and creators",
        getStarted: "Get Started",
        learnMore: "Learn More"
      },
      services: {
        title: "Our Services",
        subtitle: "Choose the service that fits your needs and start your online journey",
        domain: {
          title: "Subdomain Management",
          description: "Free subdomain registration and management with custom DNS records",
          features: ["Free Registration", "Custom DNS", "Instant Activation", "Reliable"],
          status: "Live",
          action: "Enter Service"
        },
        email: {
          title: "Email Forwarding",
          description: "Forward your domain emails to any mailbox while protecting your privacy",
          features: ["Privacy Protection", "Unlimited Forwarding", "Spam Filter", "Instant Delivery"],
          status: "Coming Soon",
          action: "Stay Tuned"
        }
      },
      features: {
        title: "Why Choose Us",
        free: {
          title: "Completely Free",
          description: "All services are free forever, no hidden fees"
        },
        fast: {
          title: "Fast Deployment",
          description: "Powered by Cloudflare with global CDN"
        },
        secure: {
          title: "Secure & Reliable",
          description: "Enterprise-grade security with encrypted data"
        },
        support: {
          title: "Technical Support",
          description: "Active community and professional support"
        }
      },
      stats: {
        users: "Registered Users",
        domains: "Hosted Domains",
        uptime: "Uptime",
        countries: "Countries Served"
      },
      cta: {
        title: "Ready to Get Started?",
        subtitle: "Sign up now and use all services for free",
        button: "Sign Up Free"
      },
      footer: {
        description: "Free internet infrastructure services for developers and creators",
        services: "Services",
        support: "Support",
        legal: "Legal",
        domain: "Domain Management",
        email: "Email Forwarding",
        docs: "Documentation",
        api: "API",
        status: "Service Status",
        terms: "Terms of Service",
        privacy: "Privacy Policy"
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
  });

export default i18n;
