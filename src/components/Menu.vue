<template>
	<!-- 修改密码对话框 -->
	<el-dialog v-model="modifyPwdVisible" title="修改密码" width="500" append-to-body :show-close='true' class="password-dialog">
	    <el-form :model="userSave" label-position='top' :rules="passwordRules" ref="passwordFormRef">
			<el-form-item label="新密码" prop="password" label-width="80px">
				<el-input 
					v-model="userSave.password" 
					autocomplete="off" 
					placeholder="请输入新密码" 
					type="password" 
					show-password
					class="password-input"
				/>
			</el-form-item>
			<el-form-item label="确认密码" prop="password_confirm" label-width="80px">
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
	<div class="menu-container">
		<el-menu
		  ref="menu"
		  :default-active="defaultPath"
		  background-color='#0f172a'
		  :collapse-transition='false'
		  mode="horizontal"
		  active-text-color="#6366f1"
		  class="main-menu"
		  :default-openeds="openedMenus"
		  text-color="#ecf0f1"
		  :collapse="isCollapse"
		  router
		> 
			
		  <!-- Logo区域 - 已替换为新的SVG Logo和BlackBagTest -->
		  <el-menu-item index="0" class="logo-area">
		    <div class='logo-container'>
		    	<!-- 新的SVG Logo -->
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
		  
		  <!-- 项目首页 -->
		  <el-menu-item index="/project/index" class="menu-item" @click='toNavagation'>
			  <template #title>
			  	<el-icon class="menu-icon"><component is="House"></component></el-icon>
			  	<span class="menu-text">项目首页</span>
			  </template>
		  </el-menu-item>
		  
		  <!-- 动态菜单 -->
		  <template v-for="menu_obj in menus">
			  <el-sub-menu 
				:index="menu_obj.id"  
				:key='menu_obj.id' 
				v-if="menu_obj.has_permission === true"
				class="sub-menu"
				popper-class="custom-submenu-popup"
			  >
					<template #title>
						<el-icon class="menu-icon"><component :is="menu_obj.icon"></component></el-icon>
						<span class="menu-text">{{ menu_obj.name }}</span>
					</template>
					<template v-for="menu_child_obj in menu_obj.children" :key='menu_child_obj.path'>
						<el-menu-item 
							v-if='menu_child_obj.has_permission' 
							:index="menu_child_obj.path" 
							class="sub-menu-item"
							@click='addHomePage(menu_obj.name, menu_child_obj.name)'
						>
							<template #title>
								<el-icon class="sub-menu-icon"><component :is="menu_child_obj.icon"></component></el-icon>
								<span class="sub-menu-text">{{ menu_child_obj.name }}</span>
							</template>
						</el-menu-item>
					</template>
			  </el-sub-menu>
		  </template>
		  
		  
		  <!-- 我的项目 -->
		  <el-menu-item index='/myProjects' class="menu-item my-project-item" @click='toMyProject'>
		  			 <template #title>
		  				<el-icon class="menu-icon"><component is="StarFilled"></component></el-icon>
		  				<span class="menu-text">我的项目</span>
		  			 </template>
		  </el-menu-item>
		  
		 
		 <!-- 右侧功能区 -->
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
			 
			 <!-- 用户菜单 -->
			 <el-dropdown @command="handleCommand" class="user-dropdown">
				  <div class="user-info">
					<el-avatar 
						:size="36" 
						class="user-avatar"
						:src="userAvatar"
					>
					  {{ user_name ? user_name.charAt(0).toUpperCase() : 'U' }}
					</el-avatar>
					<div class="user-details">
						<span class="user-name">{{ user_name }}</span>
						<el-icon class="dropdown-arrow"><arrow-down /></el-icon>
					</div>
				  </div>
				  <template #dropdown>
					<el-dropdown-menu class="user-dropdown-menu">
					  <el-dropdown-item command="modifyPwd" class="dropdown-item">
					  	<el-icon><Key /></el-icon>
					  	<span>修改密码</span>
					  </el-dropdown-item>
					  <el-dropdown-item divided command="logout" class="dropdown-item logout">
					  	<el-icon><SwitchButton /></el-icon>
					  	<span>退出登录</span>
					  </el-dropdown-item>
					</el-dropdown-menu>
				  </template>
			 </el-dropdown>
		 </div>
		 
		</el-menu>
	</div>
</template>

<script>
import {mapState, mapActions, mapMutations} from 'vuex'
import { Menu, Fold, Expand, ArrowDown, ArrowUp, Key, Document, SwitchButton, QuestionFilled, FullScreen, StarFilled, House } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
  setup() {
  	return {
  		Fold,
		Menu,
		Expand,
		ArrowDown,
		ArrowUp,
		Key,
		Document,
		SwitchButton,
		QuestionFilled,
		FullScreen,
		StarFilled,
		House
  	}
  },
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
		menus: '',
		loading: true,
		defaultPath: '',
		first_menu_name: '项目首页',
		second_menu_name: '',
		isCollapse: false,
		isExpand: false,
		openedMenus: [],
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
		},
		// 用户头像URL（如果有的话）
		userAvatar: ''
  	}
  },
  props: {
	'width':{
		type: String,
	}
  },
  computed: {
  	...mapState(['role_id', 'pathPermission', 'user_name', 'user_id'])
  },
  methods: {
	  ...mapMutations(['addTags', 'setPathPermission']),
	  toMyProject(){
	  	this.$router.push({name: 'myProject'})
	  	this.defaultPath = '/myProjects'
	  },
	  addHomePage(first_name, second_name){
	  	this.first_menu_name = first_name
		this.second_menu_name = second_name
	  },
	  play_menu(){
	  	document.getElementById('home_menu').style='display:block;'
	  },
	  toProjects(){
	  	this.$router.push({name: 'myProject'})
	  },
	  exitLogin(){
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
	      // 这里可以添加退出登录的逻辑，比如清除token等
	      this.$router.push({name: 'login'})
	      ElMessage({
	        type: 'success',
	        message: '已退出登录',
	      })
	    }).catch(() => {
	      // 取消退出
	    })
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
	  handleCommand(command){
	  	if (command === 'modifyPwd'){
	  		this.modifyPwdVisible = true
			// 重置表单
			this.$nextTick(() => {
				if (this.$refs.passwordFormRef) {
					this.$refs.passwordFormRef.resetFields();
				}
			});
	  	}else if(command === 'help'){
	  		this.openHelp()
	  	}else if(command === 'logout'){
	  		this.exitLogin()
	  	}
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
				console.error('请正确填写密码信息:', error);
			} else {
				console.error('修改密码失败:', error);
			}
		}
	  },
	  handleExpand(){
		if (this.isExpand){
			this.isExpand = false
			for (let i = 0; i < this.menus.length; i++) {
				this.$refs.menu.close(this.menus[i].id)
			}
		}else{
			this.isExpand = true
			for (let i = 0; i < this.menus.length; i++) {
				this.$refs.menu.open(this.menus[i].id)
			}
		}
	  },
	  async getRole(){
		  const response = await this.$api.getRole(this.role_id, {is_add: false})
		  if (response.status === 200){
			  this.menus = [...response.data.result.role_permissions]
			  this.defaultPath = this.$route.path	  
		  }
	  },
	  // 生成用户头像背景色
	  generateAvatarColor(name) {
	    if (!name) return '#409EFF'
	    
	    const colors = [
	      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
	      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
	    ]
	    
	    // 根据用户名首字母生成颜色
	    const charCode = name.charCodeAt(0)
	    return colors[charCode % colors.length]
	  }
  },
  watch: {
      // 监听 isCollapse 的变化
      isCollapse(newVal) {
        // 触发事件，通知父组件
        this.$emit('collapse-change', newVal);
      },
    },
  created() {
	  this.getRole()
	  const topic_info = window.localStorage.getItem('topic_info')
	  if (topic_info){
	  	this.topicValue = JSON.parse(topic_info).name
	  }
  }
}
</script>

<style scoped>
	/* 主容器 */
	.menu-container {
		position: relative;
		width: 100%;
		height: 69px;
		background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
		z-index: 1000;
	}
	
	/* 主菜单 */
	.main-menu {
		height: 69px;
		display: flex;
		align-items: center;
		padding: 0 20px;
		border-bottom: none;
		background: transparent !important;
	}
	
	/* Logo区域 - 更新为新Logo样式 */
	.logo-area {
		width: 190px;
		height: 64px;
		padding: 0 !important;
		margin-right: 0px;
		background: transparent !important;
	}
	
	.logo-area:hover {
		background: transparent !important;
	}
	
	.logo-container {
		display: flex;
		align-items: center;
		width: 100%;
		height: 100%;
		padding: 0;
		gap: 12px;
	}
	
	/* 新的Logo样式 */
	.logo-circle {
		position: relative;
		width: 40px;
		height: 40px;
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
		gap: 2px;
		max-width: 120px;
		height: 100%;
	}
	
	.platform-name {
		font-size: 18px;
		font-weight: 800;
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		margin: 0;
		letter-spacing: -0.5px;
		line-height: 1.1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 140px;
		text-align: left;
		padding-bottom: 2px;
	}
	
	.platform-slogan-container {
		display: flex;
		align-items: flex-start;
		height: 16px;
	}
	
	.platform-slogan {
		color: rgba(255, 255, 255, 0.7);
		font-size: 11px;
		margin: 0;
		font-weight: 400;
		letter-spacing: 0.5px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 140px;
		text-align: left;
		line-height: 1;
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
	
	/* 菜单项 */
	.menu-item {
		height: 64px;
		display: flex;
		align-items: center;
		padding: 0 22px;
		margin: 0 2px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		border-bottom: 3px solid transparent;
		background: transparent !important;
	}
	
	.menu-item:hover {
		background: rgba(255, 255, 255, 0.08) !important;
		border-bottom-color: rgba(99, 102, 241, 0.5);
		transform: translateY(-1px);
	}
	
	.menu-item.is-active {
		border-bottom-color: #6366f1;
		background: rgba(99, 102, 241, 0.1) !important;
	}
	
	.menu-icon {
		margin-right: 10px;
		font-size: 18px;
		color: rgba(255, 255, 255, 0.8);
	}
	
	.menu-text {
		font-size: 15px;
		font-weight: 500;
		letter-spacing: 0.3px;
		color: rgba(255, 255, 255, 0.9);
	}
	
	/* 我的项目特殊样式 */
	.my-project-item {
		position: relative;
		overflow: hidden;
	}
	
	.my-project-item::before {
		content: '';
		position: absolute;
		top: 0;
		left: -100%;
		width: 100%;
		height: 100%;
		background: linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.15), transparent);
		transition: left 0.6s;
	}
	
	.my-project-item:hover::before {
		left: 100%;
	}
	
	.my-project-item .menu-icon {
		color: #FFD700;
	}
	
	/* 子菜单 */
	.sub-menu {
		height: 64px;
		width: 145px;
		display: flex;
		align-items: center;
		background: transparent !important;
	}
	
	:deep(.el-sub-menu__title) {
		height: 64px !important;
		background: transparent !important;
		color: rgba(255, 255, 255, 0.9) !important;
	}
	
	/* 子菜单项 */
	.sub-menu-item {
		max-width: 180px;
		transition: all 0.3s ease;
	}
	
	.sub-menu-icon {
		margin-right: 10px;
		font-size: 16px;
	}
	
	.sub-menu-text {
		font-size: 14px;
	}
	
	/* 右侧工具栏 */
	.right-toolbar {
		position: absolute;
		right: 24px;
		top: 0;
		height: 64px;
		display: flex;
		align-items: center;
		gap: 18px;
	}
	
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
	
	/* 用户下拉菜单 */
	.user-dropdown {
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
		flex-shrink: 0;
		font-weight: 700;
		color: white;
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		transition: transform 0.3s ease;
	}
	
	.user-info:hover .user-avatar {
		transform: scale(1.05);
	}
	
	.user-details {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	
	.user-name {
		font-size: 15px;
		font-weight: 600;
		max-width: 120px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: white;
	}
	
	.dropdown-arrow {
		font-size: 14px;
		color: rgba(255, 255, 255, 0.7);
		transition: transform 0.3s ease;
	}
	
	.user-dropdown:hover .dropdown-arrow {
		transform: rotate(180deg);
		color: white;
	}
	
	/* 下拉菜单 */
	.user-dropdown-menu {
		margin-top: 0px;
		min-width: 160px;
		border-radius: 12px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.1);
		background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
		overflow: hidden;
	}
	
	.user-dropdown-menu span {
		color: rgba(255, 255, 255, 0.9);
	}
	
	.dropdown-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 20px;
		font-size: 14px;
		color: rgba(255, 255, 255, 0.9);
		transition: all 0.3s ease;
		border-radius: 4px;
		margin: 4px 8px;
		width: auto;
	}
	
	/* 修复下拉项悬浮颜色问题 */
	:deep(.el-dropdown-menu__item):hover {
		background-color: rgba(99, 102, 241, 0.2) !important;
		color: white !important;
	}
	
	:deep(.el-dropdown-menu__item) .el-icon {
		color: rgba(255, 255, 255, 0.8);
	}
	
	:deep(.el-dropdown-menu__item):hover .el-icon {
		color: white !important;
	}
	
	:deep(.el-dropdown-menu__item).logout:hover {
		background-color: rgba(245, 108, 108, 0.2) !important;
		color: #f56c6c !important;
	}
	
	:deep(.el-dropdown-menu__item).logout:hover .el-icon {
		color: #f56c6c !important;
	}
	
	.dropdown-item.logout:hover {
		background: rgba(245, 108, 108, 0.1) !important;
		color: #f56c6c !important;
	}
	
	.dropdown-item .el-icon {
		font-size: 16px;
	}
	
	/* 对话框样式优化 */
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
	
	.dialog-footer {
		display: flex;
		align-items: center;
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
	
	/* 响应式调整 */
	@media (max-width: 1200px) {
		.user-name {
			max-width: 100px;
		}
		
		.logo-area {
			width: 170px;
			margin-right: 20px;
		}
		
		.platform-name {
			font-size: 16px;
			max-width: 120px;
		}
		
		.platform-slogan {
			font-size: 10px;
			max-width: 120px;
		}
	}
	
	@media (max-width: 992px) {
		.menu-item {
			padding: 0 16px;
		}
		
		.logo-area {
			width: 150px;
		}
		
		.platform-name {
			font-size: 15px;
			max-width: 100px;
		}
		
		.platform-slogan {
			display: none;
		}
		
		.platform-slogan-container {
			display: none;
		}
		
		.logo-circle {
			width: 35px;
			height: 35px;
		}
		
		.right-toolbar {
			right: 15px;
			gap: 12px;
		}
		
		.user-info {
			padding: 6px 10px;
		}
		
		.user-name {
			max-width: 80px;
		}
	}
	
	@media (max-width: 768px) {
		.menu-container {
			height: 60px;
		}
		
		.main-menu {
			height: 60px;
			padding: 0 10px;
		}
		
		.menu-item {
			height: 60px;
			padding: 0 12px;
		}
		
		.logo-area {
			width: 130px;
			margin-right: 10px;
		}
		
		.platform-info {
			display: none;
		}
		
		.menu-text {
			font-size: 14px;
		}
		
		.user-name {
			display: none;
		}
		
		.user-info {
			padding: 5px;
		}
		
		.toolbar-item {
			width: 36px;
			height: 36px;
		}
	}
	
	/* 深色模式适配 */
	:deep(.el-menu--horizontal) .el-sub-menu .el-sub-menu__title:hover {
		background: rgba(255, 255, 255, 0.08) !important;
	}
	
	:deep(.el-menu--horizontal) .el-menu-item:not(.is-disabled):hover {
		background: rgba(255, 255, 255, 0.08) !important;
	}
	
	:deep(.el-dropdown-menu__item) {
		padding: 10px 20px;
		color: rgba(255, 255, 255, 0.9);
	}
	
	:deep(.el-dialog__header) {
		padding: 20px 20px 10px;
		border-bottom: 1px solid #e4e7ed;
	}
	
	:deep(.el-dialog__body) {
		padding: 20px;
	}
</style>

<style>
	/* 自定义子菜单弹出框样式 - 与用户下拉菜单保持一致 */
	.custom-submenu-popup {
		border-radius: 12px !important;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2) !important;
		border: 1px solid rgba(255, 255, 255, 0.1) !important;
		background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%) !important;
		overflow: hidden !important;
		padding: 0 !important;
		margin-top: 0px !important;
	}
	
	.custom-submenu-popup .el-menu {
		background: transparent !important;
		border: none !important;
		padding: 0 !important;
	}
	
	.custom-submenu-popup .el-menu-item {
		display: flex !important;
		align-items: center !important;
		gap: 12px !important;
		padding: 12px 20px !important;
		font-size: 14px !important;
		color: rgba(255, 255, 255, 0.9) !important;
		transition: all 0.3s ease !important;
		margin: 0 !important;
		width: 100% !important;
		height: auto !important;
		min-height: 44px !important;
		line-height: normal !important;
		box-sizing: border-box !important;
		position: relative !important;
		/* 添加明显的底部边框 */
		border-bottom: 1px solid rgba(255, 255, 255, 0.15) !important;
	}
	
	/* 最后一个菜单项去掉底部边框 */
	.custom-submenu-popup .el-menu-item:last-child {
		border-bottom: none !important;
	}
	
	/* 鼠标悬停时的底部边框颜色变化 */
	.custom-submenu-popup .el-menu-item:hover {
		border-bottom-color: rgba(99, 102, 241, 0.5) !important;
	}
	
	/* 激活状态的底部边框 */
	.custom-submenu-popup .el-menu-item.is-active {
		border-bottom-color: #6366f1 !important;
	}
	
	.custom-submenu-popup .el-menu-item .el-icon {
		font-size: 16px !important;
		color: rgba(255, 255, 255, 0.8) !important;
		margin-right: 10px !important;
		width: 20px !important;
		height: 20px !important;
	}
	
	.custom-submenu-popup .el-menu-item:hover {
		background-color: rgba(99, 102, 241, 0.2) !important;
		color: white !important;
	}
	
	.custom-submenu-popup .el-menu-item:hover .el-icon {
		color: white !important;
	}
	
	.custom-submenu-popup .el-menu-item.is-active {
		background-color: rgba(99, 102, 241, 0.3) !important;
		color: white !important;
	}
	
	.custom-submenu-popup .el-menu-item.is-active .el-icon {
		color: white !important;
	}
	
	/* 菜单项之间的间隔效果 - 通过边框实现 */
	.custom-submenu-popup .el-menu-item:not(:last-child)::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 20px;
		right: 20px;
		height: 1px;
		background: linear-gradient(90deg, 
			rgba(255, 255, 255, 0) 0%, 
			rgba(255, 255, 255, 0.2) 20%, 
			rgba(255, 255, 255, 0.2) 80%, 
			rgba(255, 255, 255, 0) 100%) !important;
	}
	
	/* 确保箭头图标正确显示 */
	.custom-submenu-popup .el-sub-menu__icon-arrow {
		color: rgba(255, 255, 255, 0.7) !important;
		margin-top: -8px !important;
	}
	
	/* 修复子菜单的下拉菜单样式 */
	.custom-submenu-popup .el-menu--popup {
		min-width: 160px !important;
	}
	
	/* 二级子菜单样式 */
	.custom-submenu-popup .el-menu--popup .custom-submenu-popup {
		margin-left: 4px !important;
		margin-top: -8px !important;
	}
	
	/* 增强用户下拉菜单项的底部边框 */
	.user-dropdown-menu .el-dropdown-menu__item {
		position: relative;
		border-bottom: 1px solid rgba(255, 255, 255, 0.15) !important;
	}
	
	.user-dropdown-menu .el-dropdown-menu__item:last-child {
		border-bottom: none !important;
	}
	
	.user-dropdown-menu .el-dropdown-menu__item:hover {
		border-bottom-color: rgba(99, 102, 241, 0.5) !important;
	}
	
	.user-dropdown-menu .el-dropdown-menu__item.logout:hover {
		border-bottom-color: rgba(245, 108, 108, 0.5) !important;
	}
	
	/* 修改用户头像下拉菜单文字居中显示 */
	.user-dropdown-menu .el-dropdown-menu__item {
		display: flex !important;
		justify-content: center !important; /* 水平居中 */
		align-items: center !important; /* 垂直居中 */
		text-align: center !important; /* 文本居中 */
	}
	
	.user-dropdown-menu .el-dropdown-menu__item .el-icon {
		position: absolute !important; /* 图标绝对定位 */
		left: 20px !important; /* 图标距离左边20px */
		top: 50% !important;
		transform: translateY(-50%) !important; /* 垂直居中 */
		margin-right: 0 !important; /* 移除原来的右边距 */
	}
	
	.user-dropdown-menu .el-dropdown-menu__item span {
		display: block !important;
		width: 100% !important;
		text-align: center !important;
		padding-left: 24px !important; /* 为图标留出空间 */
		padding-right: 24px !important; /* 对称 */
	}
	
	/* 确保退出登录项也居中 */
	.user-dropdown-menu .el-dropdown-menu__item.logout {
		display: flex !important;
		justify-content: center !important;
		align-items: center !important;
		text-align: center !important;
	}
	
	.user-dropdown-menu .el-dropdown-menu__item.logout .el-icon {
		position: absolute !important;
		left: 20px !important;
		top: 50% !important;
		transform: translateY(-50%) !important;
		margin-right: 0 !important;
	}
	
	.user-dropdown-menu .el-dropdown-menu__item.logout span {
		display: block !important;
		width: 100% !important;
		text-align: center !important;
		padding-left: 24px !important;
		padding-right: 24px !important;
	}
	
	/* 使用深度选择器来覆盖element-plus样式 */
	 .password-dialog.el-dialog {
	   border-radius: 12px !important;
	 }
</style>