<template>
    <el-menu
		  ref="menu"
		  :default-active="$route.path"
		  :background-color='userColor.menu_background_color'
		  :collapse-transition='false'
		  :style="{height: '100vh', position: 'fixed', 'overflow-y': 'auto', width: width }"
		  :active-text-color="userColor.active_text_color"
		  class="menu"
		  :default-openeds="openedMenus"
		  :text-color="userColor.menu_text_color"
		  :collapse="isCollapse"
		  router
		>
		  <div class='title'>
			<el-tooltip :content="isCollapse ? '展开菜单' : '折叠菜单'"  placement="right">
				<el-icon v-if='!isCollapse' @click="handleClose" :style="{'margin-top': '20px', 'margin-left': '24px', color: userColor.menu_text_color}"><Fold/></el-icon>
				<el-icon v-if='isCollapse' @click="handleClose" :style="{'margin-top': '20px', 'margin-left': '24px', color: userColor.menu_text_color}"><Expand/></el-icon>
			</el-tooltip>
			<!-- <img src="../assets/images/logo_black.png" v-if='!isCollapse' :style="{color: userColor.menu_text_color}"> -->
			<label :style="{color: userColor.menu_text_color}" v-if='!isCollapse'>测试平台</label>
			<el-tooltip :content="isExpand ? '全部收起' : '全部展开'"  placement="right" v-if='!isCollapse'>
				<el-icon v-if='isExpand' @click="handleExpand" :style="{'margin-top': '20px', 'padding-left': '30px', color: userColor.menu_text_color}"><ArrowUp/></el-icon>
				<el-icon v-if='!isExpand'  @click="handleExpand" :style="{'margin-top': '20px', 'padding-left': '30px', color: userColor.menu_text_color}"><ArrowDown/></el-icon>
			</el-tooltip>
		 </div>
		  <template v-for="menu_obj in menus">
			  <el-sub-menu :index="menu_obj.id"  :key='menu_obj.id' v-if="menu_obj.has_permission === true" >
					<template #title>
						<el-icon><component :is="menu_obj.icon"></component></el-icon>
						<span>{{ menu_obj.name }}</span>
					</template>
					<template v-for="menu_child_obj in menu_obj.children" :key='menu_child_obj.path'>
						<el-menu-item v-if='menu_child_obj.has_permission' :index="menu_child_obj.path" @click='addTag(menu_child_obj.path, menu_child_obj.name, menu_child_obj.role_permission_id)'>
							<template #title>
								<el-icon><component :is="menu_child_obj.icon"></component></el-icon>
								<span>{{ menu_child_obj.name }}</span>
							</template>
						</el-menu-item>
					</template>
			  </el-sub-menu>
		  </template>
	</el-menu>
</template>

<script>
import {mapState, mapActions, mapMutations} from 'vuex'
import { Menu, Fold, Expand, ArrowDown, ArrowUp} from '@element-plus/icons-vue'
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
		isCollapse: false,
		isExpand: false,
		openedMenus: [],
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
  	...mapState(['role_id', 'pathPermission'])
  },
  methods: {
	  ...mapMutations(['addTags', 'setPathPermission']),
	  addTag(path, name, role_permission_id){
		  const newPathPermission = {}
		  newPathPermission[path] = role_permission_id
		  this.setPathPermission(Object.assign(this.pathPermission, newPathPermission))
		  this.addTags({path: path, name: name})
	  },
	  handleClose() {
	        this.isCollapse = !this.isCollapse; // 切换折叠状态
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
	.title {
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
	}
</style>
