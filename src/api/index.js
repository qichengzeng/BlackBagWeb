import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router/index.js'

const base_url = 'http://192.168.2.15:18000'
const http_request = axios.create({
	baseURL: base_url,
	validateStatus: function(status){
		return true
	}
})

http_request.interceptors.request.use(function(config){
	if (config.url != '/user/login/' && config.url != '/user/navigation'){
		config.headers['Authorization'] = 'Bearer ' + JSON.parse(window.localStorage.getItem('token'))
	}
	return config
})

http_request.interceptors.response.use(function(res){
	if (res.status === 401){
		router.push({name: 'login'})
	}
	if(res.status === 400){
		for(let error_obj in res.data.result){
			ElMessage({
			  type: 'error',
			  duration: 5000,
			  showClose: true, 
			  message: res.data.result[error_obj][0],
			})
		}
	}
	return res
})


export default {
	// 导航分组接口
	getGroups(params){
		return http_request.get('/user/group/', {params: params})
	},
	getGroup(id){
		return http_request.get(`/user/group/${id}`)
	},
	updateGroup(id, params){
		return http_request.put(`/user/group/${id}/`, params)
	},
	createGroup(params){
		return http_request.post('/user/group/', params)
	},
	deleteGroup(id){
		return http_request.delete(`/user/group/${id}/`)
	},
	// 导航接口
	getNavigations(params){
		return http_request.get('/user/navigation/', {params: params})
	},
	getNavigation(id){
		return http_request.get(`/user/navigation/${id}`)
	},
	updateNavigation(id, params){
		return http_request.put(`/user/navigation/${id}/`, params)
	},
	createNavigation(params){
		return http_request.post('/user/navigation/', params)
	},
	deleteNavigation(id){
		return http_request.delete(`/user/navigation/${id}/`)
	},
	// 环境管理接口
	getEnvs(params){
		return http_request.get('/env/env/', {params: params})
	},
	getEnv(id){
		return http_request.get(`/env/env/${id}`)
	},
	updateEnv(id, params){
		return http_request.put(`/env/env/${id}/`, params)
	},
	createEnv(params){
		return http_request.post('/env/env/', params)
	},
	deleteEnv(id){
		return http_request.delete(`/env/env/${id}/`)
	},
	// selenium执行机管理接口
	getWebExecutors(params){
		return http_request.get('/env/web_executor/', {params: params})
	},
	getWebExecutor(id){
		return http_request.get(`/env/web_executor/${id}`)
	},
	updateWebExecutor(id, params){
		return http_request.put(`/env/web_executor/${id}/`, params)
	},
	createWebExecutor(params){
		return http_request.post('/env/web_executor/', params)
	},
	deleteWebExecutor(id){
		return http_request.delete(`/env/web_executor/${id}/`)
	},
	// appium执行机管理接口
	getAppExecutors(params){
		return http_request.get('/env/app_executor/', {params: params})
	},
	getAppExecutor(id){
		return http_request.get(`/env/app_executor/${id}`)
	},
	updateAppExecutor(id, params){
		return http_request.put(`/env/app_executor/${id}/`, params)
	},
	createAppExecutor(params){
		return http_request.post('/env/app_executor/', params)
	},
	deleteAppExecutor(id){
		return http_request.delete(`/env/app_executor/${id}/`)
	},
	// 变量管理接口
	getPars(params){
		return http_request.get('/env/params/', {params: params})
	},
	getPar(id){
		return http_request.get(`/env/params/${id}`)
	},
	updatePar(id, params){
		return http_request.put(`/env/params/${id}/`, params)
	},
	createPar(params){
		return http_request.post('/env/params/', params)
	},
	deletePar(id){
		return http_request.delete(`/env/params/${id}/`)
	},
	// 服务管理接口
	getServices(params){
		return http_request.get('/env/service/', {params: params})
	},
	getService(id){
		return http_request.get(`/env/service/${id}`)
	},
	updateService(id, params){
		return http_request.put(`/env/service/${id}/`, params)
	},
	createService(params){
		return http_request.post('/env/service/', params)
	},
	deleteService(id){
		return http_request.delete(`/env/service/${id}/`)
	},
	// Db管理接口
	getDbs(params){
		return http_request.get('/env/db/', {params: params})
	},
	getDb(id){
		return http_request.get(`/env/db/${id}`)
	},
	updateDb(id, params){
		return http_request.put(`/env/db/${id}/`, params)
	},
	createDb(params){
		return http_request.post('/env/db/', params)
	},
	deleteDb(id){
		return http_request.delete(`/env/db/${id}/`)
	},
	// 环境服务管理接口
	getEnvServices(params){
		return http_request.get('/env/env_service/', {params: params})
	},
	getEnvService(id){
		return http_request.get(`/env/env_service/${id}`)
	},
	updateEnvService(id, params){
		return http_request.put(`/env/env_service/${id}/`, params)
	},
	createEnvService(params){
		return http_request.post('/env/env_service/', params)
	},
	deleteEnvService(id){
		return http_request.delete(`/env/env_service/${id}/`)
	},
	// DB服务管理接口
	getEnvDbs(params){
		return http_request.get('/env/env_db/', {params: params})
	},
	getEnvDb(id){
		return http_request.get(`/env/env_db/${id}`)
	},
	updateEnvDb(id, params){
		return http_request.put(`/env/env_db/${id}/`, params)
	},
	createEnvDb(params){
		return http_request.post('/env/env_db/', params)
	},
	deleteEnvDb(id){
		return http_request.delete(`/env/env_db/${id}/`)
	},
	// 平台管理接口
	getPlants(params){
		return http_request.get('/env/plant/', {params: params})
	},
	getPlant(id){
		return http_request.get(`/env/plant/${id}`)
	},
	updatePlant(id, params){
		return http_request.put(`/env/plant/${id}/`, params)
	},
	createPlant(params){
		return http_request.post('/env/plant/', params)
	},
	deletePlant(id){
		return http_request.delete(`/env/plant/${id}/`)
	},
	// 元素管理接口
	getElements(params){
		return http_request.get('/element/', {params: params})
	},
	getElement(id){
		return http_request.get(`/element/${id}`)
	},
	updateElement(id, params){
		return http_request.put(`/element/${id}/`, params)
	},
	createElement(params){
		return http_request.post('/element/', params)
	},
	deleteElement(id){
		return http_request.delete(`/element/${id}/`)
	},
	// 环境平台理接口
	getEnvPlants(params){
		return http_request.get('/env/env_plant/', {params: params})
	},
	getEnvPlant(id){
		return http_request.get(`/env/env_plant/${id}`)
	},
	updateEnvPlant(id, params){
		return http_request.put(`/env/env_plant/${id}/`, params)
	},
	createEnvPlant(params){
		return http_request.post('/env/env_plant/', params)
	},
	deleteEnvPlant(id){
		return http_request.delete(`/env/env_plant/${id}/`)
	},
	// 模块接口
	getModules(params){
		return http_request.get('/env/module/', {params: params})
	},
	getModule(id){
		return http_request.get(`/env/module/${id}`)
	},
	updateModule(id, params){
		return http_request.put(`/env/module/${id}/`, params)
	},
	createModule(params){
		return http_request.post('/env/module/', params)
	},
	deleteModule(id){
		return http_request.delete(`/env/module/${id}/`)
	},
	// 服务模块接口
	getServiceModules(params){
		return http_request.get('/env/service_module/', {params: params})
	},
	getServiceModule(id){
		return http_request.get(`/env/service_module/${id}`)
	},
	updateServiceModule(id, params){
		return http_request.put(`/env/service_module/${id}/`, params)
	},
	createServiceModule(params){
		return http_request.post('/env/service_module/', params)
	},
	deleteServiceModule(id){
		return http_request.delete(`/env/service_module/${id}/`)
	},
	// 页面接口
	getAllPlantModule(params){
		return http_request.get('/env/allPlantModule/', {params: params})
	},
	getAllServiceModule(params){
		return http_request.get('/env/allServiceModule/', {params: params})
	},
	// 页面接口
	getAllPlantModuleTwo(params){
		return http_request.get('/env/allPlantModuleTwo/', {params: params})
	},
	getAllServiceModuleTwo(params){
		return http_request.get('/env/allServiceModuleTwo/', {params: params})
	},
	getAllPlantModuleCase(params){
		return http_request.get('/env/allPlantModuleCase/', {params: params})
	},
	getAllModulePage(params){
		return http_request.get('/env/allModulePage/', {params: params})
	},
	getAllPlantElement(params){
		return http_request.get('/env/allPlantElement/', {params: params})
	},
	getPages(params){
		return http_request.get('/env/page/', {params: params})
	},
	getPage(id){
		return http_request.get(`/env/page/${id}`)
	},
	updatePage(id, params){
		return http_request.put(`/env/page/${id}/`, params)
	},
	createPage(params){
		return http_request.post('/env/page/', params)
	},
	deletePage(id){
		return http_request.delete(`/env/page/${id}/`)
	},
	// 请求头
	getHeaders(params){
		return http_request.get('/env/header/', {params: params})
	},
	getHeader(id){
		return http_request.get(`/env/header/${id}`)
	},
	updateHeader(id, params){
		return http_request.put(`/env/header/${id}/`, params)
	},
	createHeader(params){
		return http_request.post('/env/header/', params)
	},
	deleteHeader(id){
		return http_request.delete(`/env/header/${id}/`)
	},
	// cookie
	getCookies(params){
		return http_request.get('/env/cookie/', {params: params})
	},
	getCookie(id){
		return http_request.get(`/env/cookie/${id}`)
	},
	updateCookie(id, params){
		return http_request.put(`/env/cookie/${id}/`, params)
	},
	createCookie(params){
		return http_request.post('/env/cookie/', params)
	},
	deleteCookie(id){
		return http_request.delete(`/env/cookie/${id}/`)
	},
	// 脚本接口
	getPythons(params){
		return http_request.get('/script/python/', {params: params})
	},
	getPython(id){
		return http_request.get(`/script/python/${id}`)
	},
	updatePython(id, params){
		return http_request.put(`/script/python/${id}/`, params)
	},
	createPython(params){
		return http_request.post('/script/python/', params)
	},
	deletePython(id){
		return http_request.delete(`/script/python/${id}/`)
	},
	// 枚举值接口
	getEnums(params){
		return http_request.get('/script/enum/', {params: params})
	},
	getEnum(id){
		return http_request.get(`/script/enum/${id}`)
	},
	updateEnum(id, params){
		return http_request.put(`/script/enum/${id}/`, params)
	},
	createEnum(params){
		return http_request.post('/script/enum/', params)
	},
	deleteEnum(id){
		return http_request.delete(`/script/enum/${id}/`)
	},
	// 文件管理接口
	getFiles(params){
		return http_request.get('/script/file/', {params: params})
	},
	getFile(id){
		return http_request.get(`/script/file/${id}`)
	},
	updateFile(id, params){
		return http_request.put(`/script/file/${id}/`, params)
	},
	createFile(params){
		return http_request.post('/script/file/', params)
	},
	deleteFile(id){
		return http_request.delete(`/script/file/${id}/`)
	},
	// API接口
	getApis(params){
		return http_request.get('/interface/api/', {params: params})
	},
	getApi(id){
		return http_request.get(`/interface/api/${id}`)
	},
	updateApi(id, params){
		return http_request.put(`/interface/api/${id}/`, params)
	},
	createApi(params){
		return http_request.post('/interface/api/', params)
	},
	deleteApi(id){
		return http_request.delete(`/interface/api/${id}/`)
	},
	// Mock接口
	getMocks(params){
		return http_request.get('/interface/mock/', {params: params})
	},
	getMock(id){
		return http_request.get(`/interface/mock/${id}`)
	},
	updateMock(id, params){
		return http_request.put(`/interface/mock/${id}/`, params)
	},
	createMock(params){
		return http_request.post('/interface/mock/', params)
	},
	deleteMock(id){
		return http_request.delete(`/interface/mock/${id}/`)
	},
	// 步骤接口
	getActions(params){
		return http_request.get('/test/actions/', {params: params})
	},
	getSeleniumKey(params){
		return http_request.get('/test/selenium/', {params: params})
	},
	getAppiumKey(params){
		return http_request.get('/test/appium/', {params: params})
	},
	getFuncs(params){
		return http_request.get('/test/funcs/', {params: params})
	},
	getSteps(params){
		return http_request.get('/test/step/', {params: params})
	},
	getStep(id){
		return http_request.get(`/test/step/${id}`)
	},
	updateStep(id, params){
		return http_request.put(`/test/step/${id}/`, params)
	},
	createStep(params){
		return http_request.post('/test/step/', params)
	},
	deleteStep(id, params){
		return http_request.delete(`/test/step/${id}/`, params)
	},
	// 用例接口
	getCheck(){
		return http_request.get('/test/check/')
	},
	getSystemFunctionDoc(params){
		return http_request.get('/test/system_function_doc/', {params: params})
	},
	singleRunFunction(params){
		return http_request.post('/test/run_system_function/', params)
	},
	singleRunUserFunction(params){
		return http_request.post('/test/run_user_function/', params)
	},
	caseRun(params){
		return http_request.post('/test/run/', params)
	},
	locustRun(params){
		return http_request.post('/test/locust_run/', params)
	},
	downloadWindows(params){
		return http_request.post('/test/download/windows', params)
	},
	copyCase(params){
		return http_request.post('/test/copyCase/', params)
	},
	update_is_run(params){
		return http_request.post('/test/update_is_run/', params)
	},
	change_step_index(params){
		return http_request.post('/test/change_step_index/', params)
	},
	getCaseLogs(params){
		return http_request.get('/test/logs/', {params: params})
	},
	deleteCaseLog(id){
		return http_request.delete(`/test/logs/${id}/`)
	},
	getCases(params){
		return http_request.get('/test/case/', {params: params})
	},
	getCase(id){
		return http_request.get(`/test/case/${id}`)
	},
	getCaseDetail(id){
		return http_request.get(`/test/caseDetail/${id}`)
	},
	updateCase(id, params){
		return http_request.put(`/test/case/${id}/`, params)
	},
	updateCaseSteps(id, params){
		return http_request.put(`/test/casesteps/${id}/`, params)
	},
	createCase(params){
		return http_request.post('/test/case/', params)
	},
	deleteCase(id){
		return http_request.delete(`/test/case/${id}/`)
	},
	//标签
	getTags(params){
		return http_request.get('/test/tag/', {params: params})
	},
	getTag(id){
		return http_request.get(`/test/tag/${id}`)
	},
	updateTag(id, params){
		return http_request.put(`/test/tag/${id}/`, params)
	},
	createTag(params){
		return http_request.post('/test/tag/', params)
	},
	deleteTag(id){
		return http_request.delete(`/test/tag/${id}/`)
	},
	// 用户管理接口
	getUsers(params){
		return http_request.get('/user/users/', {params: params})
	},
	getUser(id){
		return http_request.get(`/user/users/${id}`)
	},
	updateUser(id, params){
		return http_request.put(`/user/users/${id}/`, params)
	},
	modify_pwd(params){
		return http_request.post(`/user/modify_pwd/`, params)
	},
	color_setting(params){
		return http_request.post(`/user/color_setting/`, params)
	},
	get_color_setting(params){
		return http_request.post(`/user/get_color_setting/`, params)
	},
	createUser(params){
		return http_request.post('/user/users/', params)
	},
	deleteUser(id){
		return http_request.delete(`/user/users/${id}/`)
	},
	// 权限管理接口
	getPermissions(params){
		return http_request.get('/user/permission', {params: params})
	},
	updatePermission(id, params){
		return http_request.put(`/user/permission/${id}/`, params)
	},
	createPermission(params){
		return http_request.post('/user/permission/', params)
	},
	deletePermission(id){
		return http_request.delete(`/user/permission/${id}/`)
	},
	// 角色管理接口
	getRole(id, params){
		return http_request.get(`/user/role/${id}/`, {params: params})
	},
	getRoles(params){
		return http_request.get('/user/role/', {params: params})
	},
	updateRole(id, params){
		return http_request.put(`/user/role/${id}/`, params)
	},
	getRolePermission(id){
		return http_request.get(`/user/role_permission/${id}`)
	},
	createRolePermission(params){
		return http_request.post('/user/role_permission/', params)
	},
	updateRolePermission(id, params){
		return http_request.put(`/user/role_permission/${id}/`, params)
	},
	deleteRole(id){
		return http_request.delete(`/user/role/${id}/`)
	},
	// 登录接口
	loginApi(params){
		return http_request.post('/user/login/', params)
	},
	// 项目管理模块中的接口
	getProject(id){
		return http_request.get(`/projects/${id}/`)
	},
	getProjects(params){
		return http_request.get('/projects/', {params: params})
	},
	createProject(params){
		return http_request.post('/projects/', params)
	},
	deleteProject(id){
		return http_request.delete(`/projects/${id}/`)
	},
	updateProject(id, params){
		return http_request.put(`/projects/${id}/`, params)
	},
	// 项目管理模块中的接口
	getProjectAppeals(params){
		return http_request.get('/project_appeal/', {params: params})
	},
	updateProjectAppeal(id, params){
		return http_request.put(`/project_appeal/${id}/`, params)
	},
	createProjectAppeal(params){
		return http_request.post('/project_appeal/', params)
	},
	//接口管理模块中的接口
	getInterfaces(params){
		return http_request.get('interfaces/', {params: params})
	},
	json_to_list(params){
		return http_request.post('/json_to_list/', params)
	},
	import_api(params){
		return http_request.post('/import_api/', params)
	},
	api_run(params){
		return http_request.post('/api_run/', params)
	},
	mock_api_run(params){
		return http_request.post('/mock_api_run/', params)
	},
	createInterface(params){
		return http_request.post('/interfaces/', params)
	},
	updateInterface(id, params){
		return http_request.put(`/interfaces/${id}/`, params)
	},
	deleteInterface(id){
		return http_request.delete(`/interfaces/${id}/`)
	},
	//用例管理模块中的接口
	getTestCase(id){
		return http_request.get(`test_steps/${id}/`)
	},
	getTestCases(params){
		return http_request.get('test_steps/', {params: params})
	},
	createTestCase(params){
		return http_request.post('/test_steps/', params)
	},
	updateTestCase(id, params){
		return http_request.put(`/test_steps/${id}/`, params)
	},
	deleteTestCase(id){
		return http_request.delete(`/test_steps/${id}/`)
	},
	//套件管理模块中的接口
	getSuite(id){
		return http_request.get(`suite/${id}/`)
	},
	getSuites(params){
		return http_request.get('suite/', {params: params})
	},
	runSuite(params){
		return http_request.post('/suite/run/', params)
	},
	createSuite(params){
		return http_request.post('/suite/', params)
	},
	updateSuite(id, params){
		return http_request.put(`/suite/${id}/`, params)
	},
	deleteSuite(id){
		return http_request.delete(`/suite/${id}/`)
	},
	getTask(id){
		return http_request.get(`task/${id}/`)
	},
	getTasks(params){
		return http_request.get('task/', {params: params})
	},
	createTask(params){
		return http_request.post('/task/', params)
	},
	updateTask(id, params){
		return http_request.put(`/task/${id}/`, params)
	},
	deleteTask(id){
		return http_request.delete(`/task/${id}/`)
	},
	//报告管理模块中的接口
	getReport(id){
		return http_request.get(`report/func/${id}/`)
	},
	getReports(params){
		return http_request.get('report/func/', {params: params})
	},
	deleteReport(id){
		return http_request.delete(`/report/func/${id}/`)
	},
	//报告管理模块中的接口
	getLocustReport(id){
		return http_request.get(`report/locust/${id}/`)
	},
	getLocustReports(params){
		return http_request.get('report/locust/', {params: params})
	},
	deleteLocustReport(id){
		return http_request.delete(`/report/locust/${id}/`)
	},
	base_url,
	
}
