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
			<el-form-item label="左侧菜单背景颜色:">
				<el-color-picker v-model="userSave.menu_background_color" show-alpha />
			</el-form-item>
			<el-form-item label="左侧菜单文字颜色:">
				<el-color-picker v-model="userSave.menu_text_color" show-alpha />
			</el-form-item>
			<el-form-item label="左侧菜单高亮颜色:">
				<el-color-picker v-model="userSave.active_text_color" show-alpha />
			</el-form-item>
			<el-form-item label="顶部背景颜色:">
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
			</el-form-item>
	    </el-form>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="colorSettingVisible = false">取消</el-button>
	        <el-button @click="color_setting">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<div class='header' :style="{backgroundColor: userColor.tag_background_color}">
		<el-tag v-for="tag in tags" :style="{backgroundColor:  (tag.path === $route.path) ? userColor.height_tag_background_color : userColor.el_tag_background_color, color: userColor.tag_text_color, border: '0', 'margin-right': '4px'}" :key="tag.name"   size="large"  closable  @click="toJump(tag)" @close='toClose(tag)'>{{ tag.name }}</el-tag>
		<el-tag v-if='tags.length >= 2' size="large" @click="clearTag" :style="{backgroundColor: userColor.el_tag_background_color, color: userColor.tag_text_color, border: '0'}">关闭所有标签</el-tag>
		<el-dropdown @command="handleCommand" class='header_user' :style="{'margin-left': 'auto', 'margin-top': '-10px', 'margin-right': '20px'}">
			  <span :style="{'color': userColor.tag_text_color, 'display': 'inline-block', 'vertical-align': 'middle', 'font-size': '16px', 'line-height': '28px'}">{{ user_name }}
				  <el-icon size="16" style="position: relative; top: 3px;"><arrow-down /></el-icon>
				  <!-- <el-avatar :size="32" icon="UserFilled" style="background-color: #409eff;"></el-avatar> -->
			  </span>
			  <template #dropdown>
				<el-dropdown-menu>
				  <el-dropdown-item command="0">全屏显示</el-dropdown-item>
				  <el-dropdown-item divided command="5">导航跳转</el-dropdown-item>
				  <el-dropdown-item divided command="6">美化设置</el-dropdown-item>
				  <el-dropdown-item divided command="4">帮助文档</el-dropdown-item>
				  <el-dropdown-item command="1" divided>选择项目</el-dropdown-item>
				  <el-dropdown-item command="3" divided>修改密码</el-dropdown-item>
				  <el-dropdown-item command="2" divided>退出登录</el-dropdown-item>
				</el-dropdown-menu>
			  </template>
		</el-dropdown>
		<div>
			
		</div>
		<!-- <div style="float: right;">
		</div> -->
	</div>
</template>

<script>
import {mapState, mapActions} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
	data() {
		return {
			env_list: [],
			colorSettingVisible: false,
			value: '',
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
	},
	computed:{
		...mapState(['tags', 'user_name', 'projectInfo', 'env_id', 'user_id']),
		currentPath() {
		      return this.$route.path;  
		},
	},
	methods: {
		getTagEffect(tag) {  
		      if (this.currentPath.includes(tag.path)) {  
		        return 'dark';   
		      } else {  
		        return 'light';  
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
		changeEnv(value){
			this.$store.commit('saveEnvId', value)
		},
		play_menu(){
			document.getElementById('home_menu').style='display:block;'
		},
		display_menu(){
			document.getElementById('home_menu').style='display:none;'
		},
		toJump(tag) {
			this.$router.push({path: tag.path})
		},
		toClose(tag){
			this.$store.commit('delTags', tag)
			if (this.tags.length != 0 ){
				if (this.$route.path === tag.path){
					this.$router.push({path: this.tags[this.tags.length - 1].path})
				}
			}else{
				this.$router.push({name: 'index'})
				this.$store.commit('addTags', {path: '/project/index', name: '项目首页'})
			}
		},
		clearTag(){
			this.$store.commit('clearTags')
			this.$router.push({name: 'index'})
			this.$store.commit('addTags', {path: '/project/index', name: '项目首页'})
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
		async getEnvs(){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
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
		}
	},
}
</script>

<style scoped>
	.header{
		height: 50px;
		min-width: 1500px;
		width: 100%;
		/* border-bottom: red; */
		/* border-bottom: 1px solid rgb(204, 204, 204); */
		background-color: white;
		padding: 9px 7px;
		box-sizing: border-box;
	}
	.header .el-tag--large.is-closable{
		margin-right: 7px;
	}
	.header span:hover{
		cursor: pointer;
	}
	.header .header_user{
		float: right;
		/* position: absolute; */
		/* right: 220px; */
		top: 11px;
	}
	.header .header_user:hover {
	  cursor: pointer;
	}
	.header_user span{
		outline: none;
	}
	/deep/ .el-scrollbar__bar.is-horizontal .el-scrollbar__thumb{
	    width: 0px !important;
		left: 500px !important;
	}
</style>