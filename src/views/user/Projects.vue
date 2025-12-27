<template>
	<!-- 修改密码对话框 -->
	<el-dialog v-model="modifyPwdVisible" title="修改密码" width="500" append-to-body :show-close='true' class="password-dialog">
	    <el-form :model="userSave" label-position='top' :rules="passwordRules" ref="passwordFormRef">
			<el-form-item label="新密码" prop="password">
				<el-input 
					v-model="userSave.password" 
					autocomplete="off" 
					placeholder="请输入新密码" 
					type="password" 
					show-password
					class="password-input"
				/>
			</el-form-item>
			<el-form-item label="确认密码" prop="password_confirm">
				<el-input 
					v-model="userSave.password_confirm" 
					autocomplete="off" 
					placeholder="请再次输入新密码" 
					type="password" 
					show-password
					class="password-input"
				/>
			</el-form-item>
	    </el-form>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="modifyPwdVisible = false">取消</el-button>
	        <el-button type="primary" @click="modify_pwd">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	
	<!-- 主菜单区域 -->
	<div class="user_projects" :class="{ 'navigation-page': isNavigationPage }">
		<el-container>
		      <el-header>
				  <el-menu
				      :default-active="$route.path"
				      mode="horizontal"
				      :ellipsis="false"
				      @select="handleSelect"
				      class="header-menu"
				    >
				      <!-- Logo区域 -->
				      <el-menu-item index="0" class="logo-container">
				        <div class='logo-wrapper'>
				        	<!-- BlackBagTest Logo -->
				        	<div class="logo-circle">
								<svg class="logo-icon" viewBox="0 0 100 100">
									<path d="M50,10 L90,30 L90,70 L50,90 L10,70 L10,30 Z" class="logo-hexagon"></path>
									<circle cx="50" cy="50" r="20" class="logo-center"></circle>
									<path d="M35,35 L65,35 L65,65 L35,65 Z" class="logo-square"></path>
								</svg>
								<div class="logo-glow"></div>
							</div>
							<div class="platform-info">
								<h1 class="platform-name">BlackBagTest</h1>
								<div class="platform-slogan-container">
									<p class="platform-slogan">智能测试解决方案</p>
								</div>
							</div>
				        </div>
				      </el-menu-item>
					
					<!-- 项目管理菜单 -->
					<el-sub-menu index="/myProjects" class="main-menu-item">
					      <template #title>
							<div class="menu-title">
								<el-icon class="menu-icon"><FolderOpened /></el-icon>
								项目管理
							</div>
					      </template>
					      <el-menu-item index='/myProjects' @click='toMyProject'>
							<el-icon><Folder /></el-icon>
							我的项目
					      </el-menu-item>
					      <el-menu-item index='/project/list' @click='toProjectList'>
							<el-icon><List /></el-icon>
							项目列表
					      </el-menu-item>
					      <el-menu-item index='/project/appeal' @click='toProjectAppeal'>
							<el-icon><DocumentAdd /></el-icon>
							我的项目申请
					      </el-menu-item>
					      <el-menu-item index='/project/myAppeal' @click='toProjectMyAppeal'>
							<el-icon><Document /></el-icon>
							我申请的项目
					      </el-menu-item>
					</el-sub-menu>
					
					<!-- 工具管理菜单 -->
					<el-sub-menu index="/tool" class="main-menu-item">
					      <template #title>
							<div class="menu-title">
								<el-icon class="menu-icon"><Tools /></el-icon>
								工具管理
							</div>
					      </template>
					      <el-menu-item index='/tools/idCard' @click='toCard'>
							<el-icon><CreditCard /></el-icon>
							银行卡/身份证/社会信用代码
					      </el-menu-item>
					</el-sub-menu>
					
					<!-- 导航页菜单 -->
					<el-menu-item index="/user/navigation" @click='toNavagation' class="main-menu-item navigation-menu-item">
						<div class="menu-title">
							<el-icon class="menu-icon"><Link /></el-icon>
							导航页
						</div>
					</el-menu-item>
					
					<!-- 右侧空白区域 -->
				  	<div class="flex-grow" />
				  	
					<!-- 右侧工具栏 -->
					<div class="right-toolbar">
						<!-- 全屏按钮 -->
						<div class="toolbar-item" @click='fullScreen'>
							<el-tooltip content="全屏显示" placement="bottom">
								<el-icon class="toolbar-icon"><FullScreen /></el-icon>
							</el-tooltip>
						</div>
						
						<!-- 帮助文档 -->
						<div class="toolbar-item" @click="openHelp">
							<el-tooltip content="帮助文档" placement="bottom">
								<el-icon class="toolbar-icon"><QuestionFilled /></el-icon>
							</el-tooltip>
						</div>
						
						<!-- 用户信息 -->
						<el-dropdown @command="handleCommand" class='header_user' trigger="click">
							  <div class="user-info">
								  <el-avatar :size="36" class="user-avatar">
									  <span class="avatar-text">{{ getFirstChar(user_name) }}</span>
								  </el-avatar>
								  <div class="user-details">
								  	<span class="user-name">{{ user_name }}</span>
									<el-icon class="user-dropdown"><arrow-down /></el-icon>
								  </div>
							  </div>
							  <template #dropdown>
								<el-dropdown-menu class="user-dropdown-menu">
									<el-dropdown-item command="modifyPwd">
										<el-icon><Key /></el-icon>
										<span>修改密码</span>
									</el-dropdown-item>
									<el-dropdown-item command="profile" divided>
										<el-icon><User /></el-icon>
										<span>个人中心</span>
									</el-dropdown-item>
									<el-dropdown-item command="settings" divided>
										<el-icon><Setting /></el-icon>
										<span>系统设置</span>
									</el-dropdown-item>
									<el-dropdown-item command="logout" divided class="logout-item">
										<el-icon><SwitchButton /></el-icon>
										<span>退出登录</span>
									</el-dropdown-item>
								</el-dropdown-menu>
							  </template>
						</el-dropdown>
					</div>
				  </el-menu>
			  </el-header>
		      <el-main>
				  <router-view></router-view>
			  </el-main>
		    </el-container>
		
	</div>
</template>

<script>
import {mapState, mapActions} from 'vuex'
import { 
	FolderOpened, Folder, List, DocumentAdd, Document,
	Tools, CreditCard, Link, ArrowDown, User, Setting, SwitchButton,
	FullScreen, QuestionFilled, Key
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
	name: 'MainLayout',
	data() {
		const validatePassword = (rule, value, callback) => {
			if (value === '') {
				callback(new Error('请输入密码'));
			} else if (value.length < 6) {
				callback(new Error('密码长度不能少于6位'));
			} else {
				if (this.userSave.password_confirm !== '') {
					this.$refs.passwordFormRef.validateField('password_confirm');
				}
				callback();
			}
		};
		
		const validatePasswordConfirm = (rule, value, callback) => {
			if (value === '') {
				callback(new Error('请再次输入密码'));
			} else if (value !== this.userSave.password) {
				callback(new Error('两次输入密码不一致'));
			} else {
				callback();
			}
		};
		
		return {
			env_list: [],
			value: '',
			defaultPath: '/myProjects',
			modifyPwdVisible: false,
			userSave: {
				id: '',
				password: '',
				password_confirm: ''
			},
			passwordRules: {
				password: [
					{ required: true, validator: validatePassword, trigger: 'blur' }
				],
				password_confirm: [
					{ required: true, validator: validatePasswordConfirm, trigger: 'blur' }
				]
			}
		}
	},
	methods:{
		handleCommand(command){
			if (command === 'logout') {
				this.exitLogin();
			} else if (command === 'profile') {
				this.$message.info('个人中心功能开发中');
			} else if (command === 'settings') {
				this.$message.info('系统设置功能开发中');
			} else if (command === 'modifyPwd') {
				this.modifyPwdVisible = true;
				// 重置表单
				this.$nextTick(() => {
					if (this.$refs.passwordFormRef) {
						this.$refs.passwordFormRef.resetFields();
					}
				});
			}
		},
		exitLogin() {
			ElMessageBox.confirm(
				'确定要退出登录吗？',
				'退出确认',
				{
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning',
					customClass: 'logout-confirm'
				}
			).then(() => {
				// 清除用户信息
				localStorage.removeItem('token');
				localStorage.removeItem('userinfo');
				
				// 跳转到登录页
				this.$router.push({name: 'login'});
				
				// 提示退出成功
				ElMessage({
					type: 'success',
					message: '已退出登录',
				});
			}).catch(() => {
				// 用户取消退出
			});
		},
		getFirstChar(name) {
			return name ? name.charAt(0).toUpperCase() : 'U'
		},
		handleSelect(key) {
			// 处理菜单选择
			console.log('Menu selected:', key);
		},
		headerRowStyle() {
			return {
				'font-weight': 'bold',
				'color': '#606266',
				'background-color': '#f5f7fa'
			}
		},
		toMyProject(){
			this.$router.push({name: 'myProject'})
			this.defaultPath = '/myProjects'
		},
		toProjectList(){
			this.$router.push({name: 'projectList'})
			this.defaultPath = '/project/list'
		},
		toProjectAppeal(){
			this.$router.push({name: 'projectAppeal'})
			this.defaultPath = '/project/appeal'
		},
		toProjectMyAppeal(){
			this.$router.push({name: 'myAppeal'})
			this.defaultPath = '/project/myAppeal'
		},
		toCard(){
			const uri = this.$api.base_url + '/tools/id_card'
			window.open(uri, '_blank');
		},
		toNavagation(){
			this.$router.push({name: 'navigation'})
			this.defaultPath = '/user/navigation'
		},
		fullScreen(){
			let full = document.fullscreenElement  
			if(!full){
				document.documentElement.requestFullscreen()
			}else{
				document.exitFullscreen()        
			}
		},
		openHelp(){
			window.open('https://gitee.com/zengqicheng/black-bag-test/wikis/pages', '_blank');
		},
		async modify_pwd(){
			try {
				await this.$refs.passwordFormRef.validate();
				this.userSave.id = this.user_id;
				const response = await this.$api.modify_pwd(this.userSave);
				if(response.status === 200){
					ElMessage({
						message: '密码修改成功',
						type: 'success'
					});
					this.modifyPwdVisible = false;
					// 清空密码字段
					this.userSave.password = '';
					this.userSave.password_confirm = '';
				}
			} catch (error) {
				if (error.errors) {
					// 表单验证失败
					ElMessage({
						message: '请正确填写密码信息',
						type: 'error'
					});
				} else {
					console.error('修改密码失败:', error);
					ElMessage({
						message: '密码修改失败，请稍后重试',
						type: 'error'
					});
				}
			}
		}
	},
	computed: {
		...mapState(['user_id', 'user_name']),
		// 判断是否为导航页
		isNavigationPage() {
			return this.$route.name === 'navigation';
		}
	},
	watch: {
		// 监听路由变化
		'$route'(to) {
			// 当路由变化时，可以在这里执行一些操作
			console.log('Route changed to:', to.name);
		}
	},
	created(){
	},
	components: {
		FolderOpened,
		Folder,
		List,
		DocumentAdd,
		Document,
		Tools,
		CreditCard,
		Link,
		ArrowDown,
		User,
		Setting,
		SwitchButton,
		FullScreen,
		QuestionFilled,
		Key
	}
}
</script>

<style scoped>
.user_projects {
	width: 100%;
	height: 100vh; /* 改为固定高度，避免内容超出 */
	font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
	transition: background 0.3s ease;
	/* 默认背景 - 浅色渐变 */
	background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
	/* 防止内容溢出 */
	overflow: hidden;
}

/* 导航页特殊背景 - 深色科技感渐变 */
.user_projects.navigation-page {
	background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
}

.el-container {
	width: 100%;
	height: 100%; /* 确保容器高度充满父元素 */
}

/* 头部样式优化 */
.el-header {
	padding: 0 !important;
	height: 70px !important; /* 固定头部高度 */
	background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
	border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	position: sticky;
	top: 0;
	z-index: 1000;
	flex-shrink: 0; /* 防止头部被压缩 */
}

/* 菜单样式优化 */
.header-menu {
	height: 100%;
	background: transparent !important;
	border: none !important;
	display: flex;
	align-items: center;
	padding: 0 24px;
}

/* Logo容器 - 优化 */
.logo-container {
	width: auto !important; /* 改为自动宽度 */
	height: 100%;
	margin-right: 30px !important;
	padding: 0 15px !important;
	border: none !important;
	display: flex !important;
	align-items: center !important;
}

.logo-container:hover {
	background: transparent !important;
}

.logo-wrapper {
	display: flex;
	align-items: center;
	gap: 16px;
	height: 100%;
	cursor: pointer;
	transition: all 0.3s ease;
}

.logo-wrapper:hover {
	transform: translateX(-2px);
}

/* Logo样式 - 修复居中问题 */
.logo-circle {
	position: relative;
	width: 50px;
	height: 50px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.logo-icon {
	width: 100%;
	height: 100%;
	filter: drop-shadow(0 0 15px rgba(99, 102, 241, 0.5));
	animation: logoFloat 6s ease-in-out infinite;
}

.logo-hexagon {
	fill: none;
	stroke: #6366f1;
	stroke-width: 4;
	stroke-linecap: round;
	stroke-linejoin: round;
	animation: hexagonPulse 3s ease-in-out infinite;
}

.logo-center {
	fill: #6366f1;
	opacity: 0.8;
	animation: centerPulse 2s ease-in-out infinite;
}

.logo-square {
	fill: rgba(255, 255, 255, 0.9);
}

.logo-glow {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%);
	animation: glowPulse 4s ease-in-out infinite;
	z-index: -1;
}

/* 平台信息 - 优化垂直布局 */
.platform-info {
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 2px; /* 减小间距让文字更紧凑 */
	min-width: 160px;
	height: 100%; /* 让容器高度充满 */
}

.platform-name {
	font-size: 20px;
	font-weight: 800;
	background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	background-clip: text;
	margin: 0;
	letter-spacing: -0.5px;
	line-height: 1.1; /* 减小行高 */
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	max-width: 160px;
	text-align: left;
	padding-bottom: 2px; /* 添加下边距 */
}

.platform-slogan-container {
	display: flex;
	align-items: flex-start;
	height: 18px; /* 固定高度 */
}

.platform-slogan {
	color: rgba(255, 255, 255, 0.7);
	font-size: 12px;
	margin: 0;
	font-weight: 400;
	letter-spacing: 0.5px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	max-width: 160px;
	text-align: left;
	line-height: 1; /* 单行显示 */
}

/* Logo动画 */
@keyframes logoFloat {
	0%, 100% { transform: translateY(0) rotate(0deg); }
	25% { transform: translateY(-3px) rotate(2deg); }
	75% { transform: translateY(2px) rotate(-2deg); }
}

@keyframes hexagonPulse {
	0%, 100% { stroke-width: 4; }
	50% { stroke-width: 5; }
}

@keyframes centerPulse {
	0%, 100% { opacity: 0.8; r: 20; }
	50% { opacity: 1; r: 21; }
}

@keyframes glowPulse {
	0%, 100% { opacity: 0.3; transform: scale(1); }
	50% { opacity: 0.5; transform: scale(1.05); }
}

/* 主菜单项样式 */
.main-menu-item {
	height: 100% !important;
	display: flex !important;
	align-items: center !important;
	padding: 0 16px !important;
	border: none !important;
	border-radius: 0 !important;
}

.main-menu-item:hover {
	background: rgba(255, 255, 255, 0.1) !important;
}

/* 确保导航页菜单项与其他菜单项颜色保持一致 */
.navigation-menu-item {
	color: rgba(255, 255, 255, 0.9) !important;
}

:deep(.main-menu-item .el-sub-menu__title),
:deep(.main-menu-item .el-menu-item) {
	height: 100% !important;
	color: rgba(255, 255, 255, 0.9) !important;
	font-size: 15px !important;
	font-weight: 500 !important;
	border: none !important;
	display: flex !important;
	align-items: center !important;
}

/* 确保导航页菜单项激活状态颜色一致 */
:deep(.main-menu-item .el-menu-item.is-active) {
	color: white !important;
	background: rgba(255, 255, 255, 0.1) !important;
}

:deep(.main-menu-item .el-sub-menu__title:hover),
:deep(.main-menu-item .el-menu-item:hover) {
	background: transparent !important;
	color: white !important;
}

.menu-title {
	display: flex;
	align-items: center;
	gap: 8px;
}

.menu-icon {
	font-size: 18px;
	color: rgba(255, 255, 255, 0.8);
}

/* 子菜单样式 */
:deep(.el-sub-menu .el-menu) {
	background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%) !important;
	border: 1px solid rgba(255, 255, 255, 0.1) !important;
	border-radius: 8px !important;
	box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3) !important;
}

:deep(.el-sub-menu .el-menu-item) {
	color: rgba(255, 255, 255, 0.8) !important;
	font-size: 14px !important;
	border-radius: 6px !important;
	margin: 4px 8px !important;
	width: auto !important;
}

:deep(.el-sub-menu .el-menu-item:hover) {
	background: rgba(99, 102, 241, 0.2) !important;
	color: white !important;
}

:deep(.el-sub-menu .el-menu-item.is-active) {
	background: linear-gradient(135deg, rgba(99, 102, 241, 0.3) 0%, rgba(139, 92, 246, 0.3) 100%) !important;
	color: white !important;
}

/* 右侧空白区域 */
.flex-grow {
	flex-grow: 1;
}

/* 右侧工具栏 */
.right-toolbar {
	display: flex;
	align-items: center;
	gap: 18px;
}

/* 工具栏项目 */
.toolbar-item {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 40px;
	height: 40px;
	border-radius: 10px;
	background: rgba(255, 255, 255, 0.08);
	cursor: pointer;
	transition: all 0.3s ease;
}

.toolbar-item:hover {
	background: rgba(255, 255, 255, 0.15);
	transform: translateY(-2px);
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.toolbar-icon {
	font-size: 20px;
	color: #ecf0f1;
}

/* 用户信息区域 */
.header_user {
	cursor: pointer;
}

.user-info {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 8px 14px;
	border-radius: 12px;
	transition: all 0.3s ease;
	border: 1px solid rgba(255, 255, 255, 0.1);
	background: rgba(255, 255, 255, 0.05);
}

.user-info:hover {
	background: rgba(255, 255, 255, 0.1);
	border-color: rgba(255, 255, 255, 0.2);
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.user-avatar {
	background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
	font-weight: 600;
	border: 2px solid rgba(255, 255, 255, 0.3);
	transition: all 0.3s ease;
}

.header_user:hover .user-avatar {
	border-color: rgba(255, 255, 255, 0.5);
	transform: scale(1.05);
}

.avatar-text {
	color: white;
	font-size: 16px;
	font-weight: 600;
}

.user-details {
	display: flex;
	align-items: center;
	gap: 6px;
}

.user-name {
	color: rgba(255, 255, 255, 0.9);
	font-size: 14px;
	font-weight: 500;
	max-width: 120px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.user-dropdown {
	color: rgba(255, 255, 255, 0.7);
	font-size: 14px;
	transition: all 0.3s ease;
}

.header_user:hover .user-dropdown {
	color: white;
	transform: translateY(1px);
}

/* 下拉菜单样式 */
:deep(.user-dropdown-menu) {
	margin-top: 8px;
	min-width: 200px;
	border-radius: 12px;
	box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
	border: 1px solid rgba(255, 255, 255, 0.1);
	background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
	overflow: hidden;
}

:deep(.user-dropdown-menu .el-dropdown-menu__item) {
	color: rgba(255, 255, 255, 0.8) !important;
	font-size: 14px !important;
	padding: 10px 20px !important;
	display: flex !important;
	align-items: center !important;
	gap: 10px !important;
	border-radius: 4px !important;
	margin: 4px 8px !important;
	width: auto !important;
}

:deep(.user-dropdown-menu .el-dropdown-menu__item:hover) {
	background: rgba(99, 102, 241, 0.2) !important;
	color: white !important;
}

:deep(.user-dropdown-menu .el-dropdown-menu__item .el-icon) {
	font-size: 16px !important;
}

:deep(.user-dropdown-menu .logout-item) {
	color: #f56c6c !important;
}

:deep(.user-dropdown-menu .logout-item:hover) {
	background: rgba(245, 108, 108, 0.1) !important;
}

/* 主内容区域 */
.el-main {
	height: calc(100vh - 70px); /* 使用固定高度计算 */
	padding: 0px !important;
	background: transparent;
	/* 允许内容区域滚动 */
	overflow-y: auto;
	overflow-x: hidden;
}

/* 修改密码对话框样式 */
.password-dialog :deep(.el-dialog) {
	border-radius: 16px;
	overflow: hidden;
	box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
	background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
	border: 1px solid rgba(255, 255, 255, 0.2);
}

.password-dialog :deep(.el-dialog__header) {
	padding: 20px 20px 10px;
	border-bottom: 1px solid #e4e7ed;
	background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
}

.password-dialog :deep(.el-dialog__title) {
	font-size: 18px;
	font-weight: 700;
	color: #1a1a1a;
}

.password-dialog :deep(.el-dialog__body) {
	padding: 20px;
}

.password-dialog :deep(.el-form-item__label) {
	font-size: 14px;
	font-weight: 600;
	color: #334155;
	margin-bottom: 8px;
}

.password-input :deep(.el-input__wrapper) {
	border-radius: 10px;
	border: 2px solid #e2e8f0;
	background: white;
	padding: 0 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
	transition: all 0.3s ease;
}

.password-input :deep(.el-input__wrapper:hover) {
	border-color: #cbd5e1;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.password-input :deep(.el-input__wrapper.is-focus) {
	border-color: #6366f1;
	box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.password-dialog .dialog-footer {
	display: flex;
	justify-content: flex-end;
	gap: 12px;
	padding-top: 20px;
	border-top: 1px solid #e4e7ed;
}

.password-dialog .dialog-footer .el-button {
	padding: 10px 24px;
	border-radius: 10px;
	font-weight: 500;
}

.password-dialog .dialog-footer .el-button--primary {
	background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
	border: none;
	transition: all 0.3s ease;
}

.password-dialog .dialog-footer .el-button--primary:hover {
	transform: translateY(-2px);
	box-shadow: 0 8px 20px rgba(99, 102, 241, 0.4);
}

/* 响应式设计 */
@media screen and (max-width: 1200px) {
	.logo-container {
		margin-right: 20px !important;
	}
	
	.platform-name {
		font-size: 18px;
		max-width: 140px;
	}
	
	.platform-slogan {
		font-size: 11px;
		max-width: 140px;
	}
	
	.logo-circle {
		width: 45px;
		height: 45px;
	}
	
	.main-menu-item {
		padding: 0 12px !important;
	}
	
	:deep(.main-menu-item .el-sub-menu__title),
	:deep(.main-menu-item .el-menu-item) {
		font-size: 14px !important;
	}
	
	.user-name {
		max-width: 100px;
	}
	
	.right-toolbar {
		gap: 12px;
	}
	
	.toolbar-item {
		width: 36px;
		height: 36px;
	}
}

@media screen and (max-width: 992px) {
	.header-menu {
		padding: 0 16px;
	}
	
	.logo-container {
		margin-right: 15px !important;
	}
	
	.platform-name {
		font-size: 16px;
		max-width: 120px;
	}
	
	.platform-slogan {
		display: none;
	}
	
	.platform-slogan-container {
		display: none;
	}
	
	.logo-circle {
		width: 40px;
		height: 40px;
	}
	
	.main-menu-item {
		padding: 0 8px !important;
	}
	
	:deep(.main-menu-item .el-sub-menu__title),
	:deep(.main-menu-item .el-menu-item) {
		font-size: 13px !important;
	}
	
	.user-name {
		display: none;
	}
	
	.user-details {
		gap: 0;
	}
	
	.toolbar-item {
		width: 32px;
		height: 32px;
	}
	
	.toolbar-icon {
		font-size: 18px;
	}
}

@media screen and (max-width: 768px) {
	.header-menu {
		padding: 0 12px;
	}
	
	.logo-container {
		width: auto !important;
		margin-right: 10px !important;
	}
	
	.platform-info {
		display: none;
	}
	
	.main-menu-item {
		padding: 0 6px !important;
	}
	
	:deep(.main-menu-item .el-sub-menu__title span:not(.el-icon)),
	:deep(.main-menu-item .el-menu-item span:not(.el-icon)) {
		display: none;
	}
	
	.menu-icon {
		margin-right: 0;
	}
	
	.right-toolbar {
		gap: 8px;
	}
	
	.toolbar-item {
		width: 30px;
		height: 30px;
		display: none;
	}
	
	.toolbar-item:last-child {
		display: flex;
	}
	
	.user-info {
		padding: 5px;
	}
}

/* 自定义滚动条 - 仅针对主内容区域 */
.el-main::-webkit-scrollbar {
	width: 8px;
}

.el-main::-webkit-scrollbar-track {
	background: rgba(255, 255, 255, 0.05);
}

.el-main::-webkit-scrollbar-thumb {
	background: rgba(99, 102, 241, 0.5);
	border-radius: 4px;
}

.el-main::-webkit-scrollbar-thumb:hover {
	background: rgba(99, 102, 241, 0.7);
}

/* 去掉原样式中的多余部分 */
/deep/ .el-scrollbar__bar.is-horizontal .el-scrollbar__thumb{
    width: 0px !important;
	left: 500px !important;
}
</style>