import { createRouter, createWebHashHistory } from 'vue-router'
import store from '../store/index.js'

const routes = [
  {
    path: '/',
    name: 'home',
    redirect: '/user/login'
  },
  {
    path: '/user/login',
    name: 'login',
    component: () => import(/* webpackChunkName: "about" */ '../views/Login.vue')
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
			path: '/project/index',
			name: 'index',
			meta: {name: '项目首页', index: 1},
			component: () => import(/* webpackChunkName: "about" */ '../views/ProjectIndex.vue'),
		},
		{
			path: '/project/interface',
			name: 'interface',
			meta: {name: '接口列表', index: 2},
			component: () => import(/* webpackChunkName: "about" */ '../views/Interface.vue'),
		},
		{
			path: '/project/test',
			name: 'test',
			meta: {name: '用例列表', index:3},
			component: () => import(/* webpackChunkName: "about" */ '../views/Test.vue'),
		},
		{
			path: '/project/test/create',
			name: 'testCreate',
			meta: {name: '新建用例', index:4},
			component: () => import(/* webpackChunkName: "about" */ '../views/TestCreate.vue'),
		},
		{
			path: '/project/test/edit',
			name: 'testEdit',
			meta: {index:3},
			component: () => import(/* webpackChunkName: "about" */ '../views/TestCreate.vue'),
		},
		{
			path: '/project/testsence',
			name: 'testsence',
			meta: {name: '场景管理', index: 5},
			component: () => import(/* webpackChunkName: "about" */ '../views/TestSence.vue'),
		},
		{
			path: '/project/env',
			name: 'env',
			meta: {name: '环境管理', index:6},
			component: () => import(/* webpackChunkName: "about" */ '../views/Env.vue'),
		},
		{
			path: '/project/testplan',
			name: 'plan',
			meta: {name: '计划管理', index:7},
			component: () => import(/* webpackChunkName: "about" */ '../views/TestPlan.vue'),
		},
		{
			path: '/project/task',
			name: 'task',
			meta: {name: '定时任务', index: 8},
			component: () => import(/* webpackChunkName: "about" */ '../views/Task.vue'),
		},
		{
			path: '/project/report',
			name: 'report',
			meta: {name: '测试报表', index:9},
			component: () => import(/* webpackChunkName: "about" */ '../views/Report.vue'),
		},
		{
			path: '/project/bug',
			name: 'bug',
			meta: {name: 'bug管理', index:10},
			component: () => import(/* webpackChunkName: "about" */ '../views/TestBug.vue'),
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
	// if (to.path === from.path){
	// 	alter('F5')
	// }
	if(to.meta.name){
		store.commit('addTags', to)
	}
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
