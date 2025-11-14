<template>
	<el-dialog v-model="editDialogVisible" :title="title" width="1100" append-to-body='append_to_body' :show-close='show_close'>
	    <el-form :model="EnumSave" :disabled='enumView' class='serachForm' :rules="enumRules" ref='enumRef'>
			<el-row :gutter="20">
				<el-col :span="12">
					<el-form-item label="枚举值类名" prop='name'>
						<el-input @input="filterEnglishAndUnderscore" v-model="EnumSave.name" autocomplete="off" placeholder="请输入枚举值名称" style="width: 960px;"/>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="所属模块" prop='module'>
						<el-cascader collapse-tags v-model='EnumSave.module' :options="plant_module_list" :props="editProps" clearable style="width: 100%;"/>
					</el-form-item>
				</el-col>
			</el-row>
			<el-row>
				<el-form-item label="枚举值描述" prop='desc'>
					<el-input v-model="EnumSave.desc" autocomplete="off" placeholder="请输入描述" style="width: 960px;" :rows="2" type="textarea"/>
				</el-form-item>
			</el-row>
			<Enum :tableData='EnumSave.value'></Enum>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer" v-if='!enumView'>
				<el-button @click="editDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_edit_permission'>保存</el-button>
			</span>
	    </template>
	</el-dialog>
	<div class="enum">
	  <el-form  :model="enumSearch" label-width="90px" class='searchForm'>
		  <el-row :gutter='20'>
		  	<el-col :span='6'>
		  		<el-form-item label="枚举值类名">
		  			<el-input v-model="enumSearch.name" placeholder="请输入枚举值类名" clearable/>
		  		</el-form-item>
		  	</el-col>
				<el-col :span='6'>
					<el-form-item label="创建人">
						<el-select v-model="enumSearch.create_by" placeholder="请选择创建人" clearable filterable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="更新人">
						<el-select v-model="enumSearch.update_by" placeholder="请选择更新人" clearable filterable>
							<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
						</el-select>
					</el-form-item>
				</el-col>
		  	<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
		  		<el-button @click="reset">重置</el-button>
		  		<el-button type="primary" @click="search">查询</el-button>
		  	</div>
		  </el-row>
	  </el-form>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <div style="padding-top: 10px; padding-right: 20px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
		   	<el-button v-if='permission.has_add_permission' @click="addEnum"  type='primary'>新增</el-button>
		   </div>
		   <el-table :max-height='550' :data="enum_list.results" class='table' :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
		   		<el-table-column label="序号" width="70" type="index" align="center"/>
		   		<el-table-column label="枚举值类名" prop="name" min-width="100" align="center"/>
		   		<el-table-column label="枚举值描述" prop="desc" min-width="100" align="center"/>
		   		<el-table-column label="所属模块" prop="module_name" min-width="100" align="center"/>
		   		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		   		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		   		<el-table-column align="center"  :width='calcMinWidth' label="操作">
		   			<template #default="scope">
		   			  <el-tooltip content="查看枚举值">
		   			  	 <el-button v-if="permission.has_read_permission" :icon="View" size="small" @click="viewEnum(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="编辑枚举值">
		   			  	<el-button v-if="permission.has_edit_permission" :icon="EditPen" size="small" @click="editEnum(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="删除枚举值">
		   			  	<el-button v-if="permission.has_delete_permission" @click="deleteEnum(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			</template>
		   		</el-table-column>
		   </el-table>
		   <div style="margin: 10px; float: right; padding-top: 10px;">
		   	<el-pagination
		   	  v-model:current-page="page_size_params.page"
		   	  v-model:page-size="page_size_params.size"
		   	  :page-sizes="[10, 20, 30, 50]"
		   	  :hide-on-single-page="false"
		   	  layout="total, sizes, prev, pager, next, jumper"
		   	  :total="enum_list.count"
		   	  @size-change="handleSizeChange"
		   	  @current-change="handleCurrentChange"
		   	/>
		   </div>
	   </div>
	  
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'
import Enum from '../../components/Enum.vue'
import * as common from '../../utils/common.js'
export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission && this.permission.has_add_permission){
			  visibleButtons += 2
		  }else if(this.permission.has_edit_permission){
			  visibleButtons += 2
		  }else{
			   visibleButtons += 1
		  }
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 60);
		}
	},
	components: {
		Enum
	},
	data() {
		return {
			user_list: [],
			enumView: false,
			show_close: false,
			permission: {},
			enumSearch:{
				name: '',
				project: '',
				create_by: '',
				update_by: '',
			},
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
				checkStrictly: true,
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			activeName: 'first',
			count: 1,
			title: '新增请求头',
			service_list: [],
			plant_list: [],
			enum_list: [],
			isAdd: true,
			editDialogVisible: false,
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			EnumSaveTmp:{
				project: '',
				name: '',
				desc: '',
				module: '',
				value: [],
			},
			EnumSave:{
				project: '',
				name: '',
				desc: '',
				module: '',
				value: [],
			},
			enumRules: {
				name: [{
					required: true,
					message: '枚举值类名不能为空',
					trigger: 'blur',
				}],
				module: [{
					required: true,
					message: '请选择所属模块',
					trigger: 'change',
				}],
				desc: [{
					required: true,
					message: '枚举值描述不能为空',
					trigger: 'blur',
				}],
				value: [{
					required: true,
					message: '枚举项不能为空',
					trigger: 'blur',
				}],
			},
			role_names: [],
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getEnums()
		},
		filterEnglishAndUnderscore(value) {
		      this.EnumSave.name = value.replace(/[^a-zA-Z_]/g, '');
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getEnums()
		},
		search(){
			this.getEnums()
		},
		reset(){
			for(let key in this.enumSearch){
				this.enumSearch[key] = ''
			}
		},
		editEnum(row_data){
			this.isAdd = false
			this.title = '编辑枚举值'
			this.enumView = false
			this.getEnum(row_data.id)
			this.editDialogVisible = true
			this.$refs.enumRef.resetFields();
		},
		viewEnum(row_data){
			this.isAdd = false
			this.title = '查看枚举值'
			this.enumView = true
			this.getEnum(row_data.id)
			this.editDialogVisible = true
			this.$refs.enumRef.resetFields();
		},
		addEnum(){
			this.EnumSave = {...this.EnumSaveTmp}
			this.EnumSave.value = []
			this.enumView = false
			this.title = '新增枚举值'
			this.editDialogVisible = true
			this.isAdd = true
			this.$refs.enumRef.resetFields();
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = response.data.results
			}
		},
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = response.data.results
			}
		},
		save(){
			if(common.hasEmptyValues(this.EnumSave.value, ['value', 'name', 'explain'])){
				ElMessage({message: "请完善枚举表格数据，所有字段都必填", type: 'error'})
			}else if (this.isAdd){
				this.createEnum()
			}else{
				this.updateEnum()
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async createEnum(){
			if(this.EnumSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['enumRef'].validate(async (valid, fields)=>{
				if(valid){
					this.EnumSave.project = this.projectInfo.id
					const response = await this.$api.createEnum(this.EnumSave)
					if(response.status === 201){
						this.editDialogVisible = false
						this.getEnums()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updateEnum(){
			if(this.EnumSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['enumRef'].validate(async (valid, fields)=>{
				if(valid){
					this.EnumSave.project = this.projectInfo.id
					const response = await this.$api.updateEnum(this.EnumSave.id, this.EnumSave)
					if(response.status === 200){
						this.editDialogVisible = false
						this.getEnums()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deleteEnum(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteEnum(id)
				  if (response.status === 204){
					  this.getEnums()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getEnum(id){
			const response = await this.$api.getEnum(id)
			if (response.status === 200){
				this.EnumSave = {...response.data.result}
			}
		},
		async getEnums(){
			this.enumSearch.project = this.projectInfo.id
			this.EnumSave.project = this.projectInfo.id
			const response = await this.$api.getEnums(Object.assign(this.enumSearch, this.page_size_params))
			if (response.status === 200){
				this.enum_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getEnums()
		this.getPlantModule()
		// this.getPlants()
		
	}
}
</script>

<style scoped>
	.enum{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.enum .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.enum .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.enum .table{
		 background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-right: 20px;
		margin-left: 20px;
	}
	/* .searchForm .el-input{
		width: 300px;
	}
	.searchForm .el-select{
		width: 300px;
	} */
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
	}
	/deep/ .dialog .el-input__wrapper{
		width: 270px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	/* ::v-deep .searchForm .el-form-item__label{
		width: 100px;
		border-top: 1px solid #dcdfe6;
		border-left: 1px solid #dcdfe6;
		border-bottom: 1px solid #dcdfe6;
		border-radius: 3px;
		align-items: center;
		background-color: var(--el-fill-color-light);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
	} */
	
</style>
