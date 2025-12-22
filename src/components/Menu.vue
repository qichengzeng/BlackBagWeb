<template>
	<el-dialog v-model="modifyPwdVisible" title="修改密码" width="600" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="userSave" label-position='top' label-width="70px">
			<el-form-item label="新密码">
				<el-input v-model="userSave.password" autocomplete="off" placeholder="请输入密码" type="password" show-password/>
			</el-form-item>
			<el-form-item label="确认密码">
				<el-input v-model="userSave.password_confirm" autocomplete="off" placeholder="请输入确认密码" type="password" show-password/>
			</el-form-item>
	    </el-form>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="modifyPwdVisible = false">取消</el-button>
	        <el-button @click="modify_pwd">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-dialog v-model="colorSettingVisible" title="美化设置" width="450" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="userSave" label-position='left' label-width="140px" inline>
			<el-form-item label="菜单背景颜色:">
				<el-color-picker v-model="userSave.menu_background_color" show-alpha />
			</el-form-item>
			<el-form-item label="菜单文字颜色:">
				<el-color-picker v-model="userSave.menu_text_color" show-alpha />
			</el-form-item>
			<el-form-item label="菜单高亮颜色:">
				<el-color-picker v-model="userSave.active_text_color" show-alpha />
			</el-form-item>
			<!-- <el-form-item label="顶部背景颜色:">
				<el-color-picker v-model="userSave.tag_background_color" show-alpha />
			</el-form-item>
			<el-form-item label="顶部标签背景颜色:">
				<el-color-picker v-model="userSave.el_tag_background_color" show-alpha />
			</el-form-item>
			<el-form-item label="顶部标签高亮颜色:">
				<el-color-picker v-model="userSave.height_tag_background_color" show-alpha />
			</el-form-item>
			<el-form-item label="顶部文字颜色:">
				<el-color-picker v-model="userSave.tag_text_color" show-alpha />
			</el-form-item>
			<el-form-item label="主背景颜色:">
				<el-color-picker v-model="userSave.body_background_color" show-alpha />
			</el-form-item> -->
	    </el-form>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="colorSettingVisible = false">取消</el-button>
	        <el-button @click="color_setting">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
    <el-menu
		  ref="menu"
		  :default-active="defaultPath"
		  :background-color='userColor.menu_background_color'
		  :collapse-transition='false'
		  mode="horizontal"
		  :active-text-color="userColor.active_text_color"
		  class="menu"
		  :default-openeds="openedMenus"
		  :text-color="userColor.menu_text_color"
		  :collapse="isCollapse"
		  router
		>
		  <el-menu-item index="0" style="background-color: skyblue; width: 200px;">
		    <div class='logo' >
		    	<img src="../assets/images/logo_B.png" >
		    	<label style="color: white;"><i>测试平台</i></label>
		    </div>
		  </el-menu-item>
		  <el-menu-item index="/project/index" @click='toNavagation'>
			  <template #title>
			  	<el-icon><component is="House"></component></el-icon>
			  	<span>项目首页</span>
			  </template>
		  </el-menu-item>
		  <template v-for="menu_obj in menus">
			  <el-sub-menu :index="menu_obj.id"  :key='menu_obj.id' v-if="menu_obj.has_permission === true" >
					<template #title>
						<el-icon><component :is="menu_obj.icon"></component></el-icon>
						<span>{{ menu_obj.name }}</span>
					</template>
					<template v-for="menu_child_obj in menu_obj.children" :key='menu_child_obj.path'>
						<el-menu-item v-if='menu_child_obj.has_permission' :index="menu_child_obj.path" @click='addHomePage(menu_obj.name, menu_child_obj.name)'>
							<template #title>
								<el-icon><component :is="menu_child_obj.icon"></component></el-icon>
								<span>{{ menu_child_obj.name }}</span>
							</template>
						</el-menu-item>
					</template>
			  </el-sub-menu>
		  </template>
		 <el-menu-item index='/myProjects' @click='toMyProject'>
			 <template #title>
			 	<el-icon><component is="StarFilled"></component></el-icon>
			 	<span>我的项目</span>
			 </template>
		 </el-menu-item>
		 <div>
			 <el-icon class='header_user' style='margin-top: 13px; margin-right: 200px;' @click='fullScreen'><FullScreen /></el-icon>
			 <el-dropdown @command="handleCommand" class='header_user' >
				  <span :style="{'color': userColor.menu_text_color, 'display': 'inline-block', 'vertical-align': 'middle','font-size': '16px', 'line-height': '28px'}">
					<el-avatar :size="36" :style="{'color': userColor.menu_text_color, 'margin-top': '10px', backgroundColor: userSave.menu_background_color}">
					  {{ user_name?.charAt(0) }}
					</el-avatar>
					{{ user_name }}
					<el-icon size="16" style="position: relative; top: 3px;" ><arrow-down />
					</el-icon>
				  </span>
				  <template #dropdown>
					<el-dropdown-menu>
					  <!-- <el-dropdown-item command="0">全屏显示</el-dropdown-item> -->
					  <!-- <el-dropdown-item divided command="5">导航跳转</el-dropdown-item> -->
					  <el-dropdown-item divided command="6">美化设置</el-dropdown-item>
					  <el-dropdown-item divided command="4">帮助文档</el-dropdown-item>
					  <!-- <el-dropdown-item command="1" divided>选择项目</el-dropdown-item> -->
					  <el-dropdown-item command="3" divided>修改密码</el-dropdown-item>
					  <el-dropdown-item command="2" divided>退出登录</el-dropdown-item>
					</el-dropdown-menu>
				  </template>
			 </el-dropdown>
		 </div>
		 
	</el-menu>
	<!-- <el-card class='home_page'  v-if='first_menu_name != "项目首页"'>
		<el-breadcrumb separator="/">
		    <el-breadcrumb-item>{{ first_menu_name }}</el-breadcrumb-item>
		    <el-breadcrumb-item><a href="/">{{ second_menu_name }}</a></el-breadcrumb-item>
		  </el-breadcrumb>
	</el-card> -->
</template>

<script>
import {mapState, mapActions, mapMutations} from 'vuex'
import { Menu, Fold, Expand, ArrowDown, ArrowUp} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
export default {
  setup() {
  	return {
  		Fold,
		Menu,
		Expand,
		ArrowDown,
		ArrowUp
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
		colorSettingVisible: false,
		isExpand: false,
		openedMenus: [],
		modifyPwdVisible: false,
		userSave: {
			id: '',
			password: '',
			password_confirm: '',
			menu_background_color: '',
			menu_text_color: '',
			active_text_color: '',
			tag_background_color: '',
			el_tag_background_color: '', 
			tag_text_color: '',
			height_tag_background_color: '',
			body_background_color: ''
		}
  	}
  },
  props: {
  	'userColor': {
  		type: Object
  	},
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
	  async color_setting(){
	  	this.userSave.id = this.user_id
	  	const response = await this.$api.color_setting(this.userSave)
	  	if(response.status === 200){
	  		ElMessage({message: '修改成功', type: 'success'})
	  		this.colorSettingVisible = false
	  		window.location.reload()
	  		
	  	}
	  },
	  async get_color_setting(){
	  	const response = await this.$api.get_color_setting({id: this.user_id})
	  	if(response.status === 200){
	  		this.userSave = {...response.data.result}
	  		
	  	}
	  },
	  toProjects(){
	  	this.$router.push({name: 'myProject'})
	  },
	  exitLogin(){
	  	this.$router.push({name: 'login'})
	  },
	  fullScreen(){
	  	let full = document.fullscreenElement  
		   if(!full){
				document.documentElement.requestFullscreen()
			}else{
				document.exitFullscreen()        
			}
	  },
	  handleCommand(command){
	  	if (command === '1'){
	  		this.toProjects()
	  	}else if(command === '2'){
	  		this.exitLogin()
	  	}else if(command === '0'){
	  		this.fullScreen()
	  	}else if(command === '3'){
	  		this.modifyPwdVisible = true
	  	}else if(command ==='4'){
	  		window.open('https://gitee.com/zengqicheng/black-bag-test/wikis/pages', '_blank');
	  	}else if(command === '5'){
	  		this.$router.push({name: 'navigation'})
	  	}else if(command === '6'){
	  		this.colorSettingVisible = true
	  		this.get_color_setting()
	  	}
	  },
	  async modify_pwd(){
	  	this.userSave.id = this.user_id
	  	const response = await this.$api.modify_pwd(this.userSave)
	  	if(response.status === 200){
	  		ElMessage({message: '修改成功', type: 'success'})
	  		this.modifyPwdVisible = false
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
	/* .title {
		margin: unset;
		height: 60px;
	}
	.title img{
		position: relative;
		top: 10px;
		left: 23px;
		width: 50px;
		height: 32px;
	}
	.title label {
		position: relative;
		left: 13px;
		top: 8px;
		display: inline-block;
		font-size: 20px;
		font-style: italic;
		vertical-align: 11px;
	} */
	.header_user :hover {
		cursor: pointer;
	}
	.header_user{
		height: 30px;
		outline: none;
		position: absolute;
		top: 0px;
		right: 10px;
	}
	.header_user :focus-visible {
		outline: none;
	}
	:deep .el-card__body{
		padding: 10px;
	}
</style>
