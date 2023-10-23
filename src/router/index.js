import { createRouter, createWebHashHistory } from 'vue-router'


const routes = [
  {
    path: '/',
    name: 'home',
    redirect: '/user/login'
  },
  {
    path: '/user/login',
    name: 'login',
    component: () => import(/* webpackChunkName: "about" */ '../views/user/Login.vue')
  },
  {
    path: '/user/register',
    name: 'register',
    component: () => import(/* webpackChunkName: "about" */ '../views/Register.vue')
  },
  {
    path: '/projects',
    name: 'projects',
    component: () => import(/* webpackChunkName: "about" */ '../views/Project.vue')
  },
  {
	path: '/project',
	name: 'projectHome',
	component: () => import(/* webpackChunkName: "about" */ '../views/ProjectHome.vue'),
	children: [
		{
			path: '/user/list',
			name: 'user',
			component: () => import(/* webpackChunkName: "about" */ '../views/user/User.vue'),
		},
		{
			path: '/user/role',
			name: 'role',
			component: () => import(/* webpackChunkName: "about" */ '../views/user/Role.vue'),
		},
		{
			path: '/user/roleCreate',
			name: 'roleCreate',
			component: () => import(/* webpackChunkName: "about" */ '../views/user/CreateEditRole.vue'),
		},
		{
			path: '/user/roleEdit',
			name: 'roleEdit',
			component: () => import(/* webpackChunkName: "about" */ '../views/user/CreateEditRole.vue'),
		},
		{
			path: '/user/permission',
			name: 'permission',
			component: () => import(/* webpackChunkName: "about" */ '../views/user/Permission.vue'),
		},
		{
			path: '/project/index',
			name: 'index',
			component: () => import(/* webpackChunkName: "about" */ '../views/ProjectIndex.vue'),
		},
		{
			path: '/project/interface',
			name: 'interface',
			component: () => import(/* webpackChunkName: "about" */ '../views/Interface.vue'),
		},
	]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 设置路由导航守卫ie，控制前端路由访问的权限
router.beforeEach((to, from, next) =>{
	const token = window.localStorage.getItem('token')
	if(token){
		next()
	}else if (to.name === 'login'){
		next()
	}else if (to.name === 'register'){
		next()
	}else{
		next({name: 'login'})
	}
})
export default router
