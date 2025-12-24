<template>
	<!-- 修改密码对话框 -->
	<el-dialog v-model="modifyPwdVisible" title="修改密码" width="500" append-to-body :show-close='true'>
	    <el-form :model="userSave" label-position='top' label-width="70px">
			<el-form-item label="新密码">
				<el-input v-model="userSave.password" autocomplete="off" placeholder="请输入新密码" type="password" show-password/>
			</el-form-item>
			<el-form-item label="确认密码">
				<el-input v-model="userSave.password_confirm" autocomplete="off" placeholder="请再次输入新密码" type="password" show-password/>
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
		  background-color='#2c3e50'
		  :collapse-transition='false'
		  mode="horizontal"
		  active-text-color="#409EFF"
		  class="main-menu"
		  :default-openeds="openedMenus"
		  text-color="#ecf0f1"
		  :collapse="isCollapse"
		  router
		>
		  <!-- Logo区域 -->
		  <el-menu-item index="0" class="logo-area">
		    <div class='logo-container'>
		    	<img src="../assets/images/logo_B.png" class="logo-image" alt="测试平台">
		    	<div class="logo-text">
		    		<h3 class="logo-title">测试平台</h3>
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
					  {{ user_name?.charAt(0) }}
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
					  <!-- <el-dropdown-item divided command="help" class="dropdown-item">
					  	<el-icon><Document /></el-icon>
					  	<span>帮助文档</span>
					  </el-dropdown-item> -->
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
import { Menu, Fold, Expand, ArrowDown, ArrowUp, Key, Document, SwitchButton, QuestionFilled } from '@element-plus/icons-vue'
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
		QuestionFilled
  	}
  },
  data() {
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
	  	}else if(command === 'help'){
	  		this.openHelp()
	  	}else if(command === 'logout'){
	  		this.exitLogin()
	  	}
	  },
	  async modify_pwd(){
	  	if (!this.userSave.password) {
	  		ElMessage({message: '请输入新密码', type: 'error'})
	  		return
	  	}
	  	
	  	if (this.userSave.password !== this.userSave.password_confirm) {
	  		ElMessage({message: '两次输入的密码不一致', type: 'error'})
	  		return
	  	}
	  	
	  	this.userSave.id = this.user_id
	  	const response = await this.$api.modify_pwd(this.userSave)
	  	if(response.status === 200){
	  		ElMessage({message: '修改成功', type: 'success'})
	  		this.modifyPwdVisible = false
	  		// 清空密码字段
	  		this.userSave.password = ''
	  		this.userSave.password_confirm = ''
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
		height: 64px;
		background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
		box-shadow: 0 2px 20px rgba(0, 0, 0, 0.15);
		z-index: 1000;
	}
	
	/* 主菜单 */
	.main-menu {
		height: 64px;
		display: flex;
		align-items: center;
		padding: 0 20px;
		border-bottom: none;
		background: transparent !important;
	}
	
	/* Logo区域 */
	.logo-area {
		width: 120px;
		height: 64px;
		padding: 0 !important;
		margin-right: 30px;
		background: transparent !important;
		/* border-right: 1px solid rgba(255, 255, 255, 0.1); */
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
	}
	
	.logo-image {
		width: 36px;
		height: 36px;
		margin-right: 12px;
		border-radius: 8px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
	}
	
	.logo-text {
		display: flex;
		flex-direction: column;
	}
	
	.logo-title {
		font-size: 18px;
		font-weight: 700;
		color: white;
		margin: 0;
		line-height: 1.2;
		letter-spacing: 0.5px;
	}
	
	.logo-subtitle {
		font-size: 11px;
		color: rgba(255, 255, 255, 0.7);
		margin: 0;
		letter-spacing: 1px;
		font-weight: 300;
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
		border-bottom-color: rgba(64, 158, 255, 0.5);
		transform: translateY(-1px);
	}
	
	.menu-item.is-active {
		border-bottom-color: #409EFF;
		background: rgba(64, 158, 255, 0.1) !important;
	}
	
	.menu-icon {
		margin-right: 10px;
		font-size: 18px;
	}
	
	.menu-text {
		font-size: 15px;
		font-weight: 500;
		letter-spacing: 0.3px;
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
	}
	
	.sub-menu-item {
		max-width: 180px;
		transition: all 0.3s ease;
	}
	
	.sub-menu-item:hover {
		background-color: rgba(64, 158, 255, 0.1) !important;
		transform: translateX(5px);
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
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
		margin-top: 8px;
		min-width: 200px;
		border-radius: 12px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.1);
		background: #2c3e50;
		overflow: hidden;
	}
	.user-dropdown-menu span {
		color: white
	}
	
	.dropdown-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 18px;
		font-size: 14px;
		color: #ecf0f1;
		transition: all 0.3s ease;
	}
	
	.dropdown-item:hover {
		background: rgba(64, 158, 255, 0.15);
		color: #409EFF;
		padding-left: 22px;
	}
	
	.dropdown-item.logout:hover {
		background: rgba(245, 108, 108, 0.15);
		color: #f56c6c;
	}
	
	.dropdown-item .el-icon {
		font-size: 16px;
	}
	
	/* 对话框样式优化 */
	.dialog-footer {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 12px;
		padding-top: 20px;
		border-top: 1px solid #e4e7ed;
	}
	
	/* 响应式调整 */
	@media (max-width: 1200px) {
		.user-name {
			max-width: 100px;
		}
		
		.logo-area {
			width: 200px;
			margin-right: 20px;
		}
	}
	
	@media (max-width: 992px) {
		.menu-item {
			padding: 0 16px;
		}
		
		.logo-area {
			width: 180px;
		}
		
		.logo-subtitle {
			display: none;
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
			width: 160px;
			margin-right: 10px;
		}
		
		.logo-title {
			font-size: 16px;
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
		padding: 14px 18px;
	}
	
	:deep(.el-dialog__header) {
		padding: 20px 20px 10px;
		border-bottom: 1px solid #e4e7ed;
	}
	
	:deep(.el-dialog__body) {
		padding: 20px;
	}
</style>