<template>
	<div class='edit_step'>
		<div class='action'>
			<el-link type="primary" style="margin-left: 10px; margin-top: 15px;">用例名称</el-link>
			<el-button class='action_btn' type="primary" @click="()=>{this.$router.go(-1)}">返回</el-button>
			<el-button class='action_btn' type="primary" @click="look_logs">测试历史</el-button>
			<el-button class='action_btn' type="primary" @click="run">执行用例</el-button>
			<el-button class='action_btn' type="primary" @click="()=>{this.$router.go(-1)}">新增用例变量</el-button>
		</div>
		
	</div>
	<div class='step_list'>
		<vxe-table
		   ref="tableRef"
		   :height="height"
		   header-align="center"
		   :row-drag-config="{trigger: 'row', isCrossDrag: true, isSelfToChildDrag:true, isToChildDrag:true}"
		   :row-config="{height: 45, drag:true}"
		   :checkbox-config="{checkField: 'is_required'}"
		   :data="tableData">
		     <vxe-column field="id" title="ID" width="70" align="center"/>
		     <vxe-column field="desc" title="步骤名称" min-width="300" align="left"/>
		     <vxe-column field="is_run" title="步骤是否执行" width="150" >
		       <template #default="{ row }">
		         <el-switch v-model="row.is_run" />
		       </template>
		     </vxe-column>
		     <vxe-column field="value" title="参数值" min-width="300" >
		       <template #default="{ row }">
		          <el-input v-model="row.value">
						   <template #append>
								 <el-dropdown @command="handleCommand">
									 <el-button :icon="Menu" />
								    <template #dropdown>
								      <el-dropdown-menu>
								        <el-dropdown-item :command="{type: 'func_generate', row: row}">参数构造器</el-dropdown-item>
								        <el-dropdown-item command="bind_env_params">绑定变量</el-dropdown-item>
								      </el-dropdown-menu>
								    </template>
								  </el-dropdown>
						   </template>
					   </el-input>
		       </template>
		     </vxe-column>
				  <vxe-column title="操作" width="110"  header-align="left">
					  <template #header>
						  <el-tooltip content="新增">
						  	<el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
						  </el-tooltip>
						  <el-tooltip content="导入">
						  	 <el-button :icon="UploadFilled" size="small"  @click="exportApiVisible = true; this.exportJson =''"></el-button>
						  </el-tooltip>
					  </template>
					  <template #default="{ row, rowIndex }">
						<el-tooltip content="新增">
							<el-button :icon="Plus" size="small" @click="addJsonParams(row)"></el-button>
						</el-tooltip>
						<el-tooltip content="删除">
							<el-button :icon="Delete" @click="delJsonParams(row)" size="small"></el-button>
						</el-tooltip>
					  </template>
				  </vxe-column>
		   </vxe-table>
	</div>
   
  
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	data() {
		return {
			name: '',
			permissions: [],
		}
	},
	computed:{
		...mapState(['projectInfo']),
	},
	created(){
		if(this.$route.query.id){
			this.getRole()
		}else{
			this.getPermissions()
		}
	},
	methods: {
		save(){
			if(this.$route.query.id){
				this.updateRolePermission(this.$route.query.id)
			}else{
				this.createRolePermission()
			}
		},
		setValue(obj, value){
			obj.has_permission = value
			obj.has_read_permission = value
			obj.has_edit_permission = value
			obj.has_delete_permission = value
			obj.has_add_permission = value
		},
		handleReadChange(obj, parent_obj){
			if(obj.has_read_permission == true){
				obj.has_permission = true
				parent_obj.has_permission = true
			}else{
				this.setValue(obj, false)
			}
		},
		handleEditChange(value, obj, parent_obj){
			if (value){
				parent_obj.has_permission = true
				obj.has_permission = true
				obj.has_read_permission = true
			}
		},
		handleChange(parent_obj, obj){
			if(obj.has_permission === true){
				parent_obj.has_permission = true
				this.setValue(obj, true)
			}else{
				this.setValue(obj, false)
			}
			
		},
		handleParentChange(permission_obj){
			if(permission_obj.has_permission===true){
				for(const children_obj of permission_obj.children){
					this.setValue(children_obj, true)
				}
			}else{
				for(const children_obj of permission_obj.children){
					this.setValue(children_obj, false)
				}
			}
		},
		async getRole(){
			const response = await this.$api.getRole(this.$route.query.id)
			if (response.status === 200){
				this.permissions = response.data.result.role_permissions
				this.name = response.data.result.name
			}
		},
		async getPermissions(){
				const response = await this.$api.getPermissions()
			    if (response.status === 200){
					this.permissions = response.data.result
			    }
		},
		async createRolePermission(){
			const response = await this.$api.createRolePermission({role_name: this.name, items: this.permissions})
			this.$router.push({name: 'role'})
		},
		async updateRolePermission(id){
			const response = await this.$api.updateRolePermission(id ,{role_name: this.name, items: this.permissions})
			this.$router.push({name: 'role'})
		}
	},
}

</script>

<style scoped>
	.edit_step{
		clear: both;
	}
	.step_list {
		clear: both;
	}
	.action .action_btn{
		float: right;
		margin: 10px;
	}

</style>