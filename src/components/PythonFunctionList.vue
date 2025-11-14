<template>
	<div class="python">
	  <el-form  :model="pythonSearch"  label-width="80px" class='searchForm'>
		  <el-row :gutter='20'>
		  	<el-col :span='6'>
		  		<el-form-item label="函数名称">
		  			<el-input v-model="pythonSearch.name" placeholder="请输入函数名称" clearable/>
		  		</el-form-item>
		  	</el-col>
			<el-col :span='6'>
				<el-form-item label="所属模块" style="margin-right: 0px;">
					<el-cascader collapse-tags v-model='pythonSearch.plant_module' :options="plant_module_list" :props="props" clearable style="width: 100%;"/>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="创建人">
					<el-select v-model="pythonSearch.create_by" placeholder="请选择创建人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span='6'>
				<el-form-item label="更新人">
					<el-select v-model="pythonSearch.update_by" placeholder="请选择更新人" clearable filterable>
						<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
					</el-select>
				</el-form-item>
			</el-col>
		  </el-row>
		  <el-row>
		  	<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
		  		<el-button @click="reset">重置</el-button>
		  		<el-button type="primary" @click="search">查询</el-button>
		  	</div>
		  </el-row>
	  </el-form>
	  <el-drawer v-model="editDrawerVisible"  direction="rtl" :title="title" size="calc(100vw - 200px)" :show-close='false' destroy-on-close>
		  <el-form :model="PythonSave" label-position='top' :disabled='funcView' :rules="pythonRules" ref='pythonRef'>
			  <el-form-item label="函数名称" prop="name">
			  	<el-input v-model="PythonSave.name" autocomplete="off" placeholder="请输入函数名称(函数名称请和函数体函数名保持一致)"/>
			  </el-form-item>
			  <el-form-item label="函数说明" prop='desc'>
			  	<el-input v-model="PythonSave.desc" autocomplete="off"  :autosize="{ minRows: 2, maxRows: 4 }" type="textarea" placeholder="请输入函数说明"/>
			  </el-form-item>
			  <el-form-item label="所属模块" prop='module'>
			  	<el-cascader collapse-tags v-model='PythonSave.module' :options="plant_module_list" :props="editProps" clearable style="width: 100%;"/>
			  </el-form-item>
			  <el-form-item label="模块导入">
			  </el-form-item>
			  <BodyEdit :bind_case_data='bind_case_data' v-model='PythonSave.package' lang='python' height="60px"></BodyEdit>
			  <br>
			  <span>函数体</span>
			  <el-tooltip placement="right" effect="light">
			    <template #content>
			  		<ul>
						<li>函数入参必须标注参数类型，ps：max_value: int</li>
						<li>函数体中的函数名必须和函数名称保持一致</li>
						<li>设置用例执行结果->case_logs_obj.result = x 来，x=1->成功 x=2->失败 x=3->错误</li>
						<li>追加用例INFO或ERROR执行日志->case_logs_obj.logs[-1].append({'title': formatter_log('INFO/ERROR', '这里输入日志标题'), 'value': '这里输入日志内容'})</li>
						<li>获取用例环境变量->case_params.envParams[这里输入key]</li>
						<li>获取用例全局变量->case_params.caseParams[这里输入key]</li>
						<li>获取第一个测试步骤API的返回体->case_params.stepResponse[0].apiResponseBody</li>
						<li>步骤的其他字段返回->apiUrl/apiMethod/apiRequestHeaders/apiRequestParams/apiRequestBody/apiStatusCode/apiResponseHeaders/apiResponseCookies</li>
			  		</ul>
			  	</template>
			       <el-icon color='green' style="margin-bottom: 20px;"><InfoFilled /></el-icon>
			  </el-tooltip>
			  <br>
			  <BodyEdit :bind_case_data='bind_case_data' v-model='PythonSave.script' lang='python' height="250px"></BodyEdit>
		  </el-form>
		  <template #footer>
			<span class="dialog-footer" v-if='!funcView'>
			  <el-button @click="editDrawerVisible = false">取消</el-button>
			  <el-button type="primary" @click="save" v-if='permission.has_add_permission || permission.has_eidt_permission'>保存</el-button>
			</span>
		  </template>
	  </el-drawer>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <div style="padding-top: 10px; padding-right: 32px; padding-bottom: 10px; background-color: white; display: flex; justify-content: flex-end" class='btn_right'>
		   	<el-button v-if='permission.has_add_permission' @click="addPython"  type='primary'>新增</el-button>
		   </div>
		   <el-table :data="page_list.results" class='table'  :header-row-style="headerRowStyle">
		   		<el-table-column label="序号" width="70" type="index" align="center"/>
		   		<el-table-column label="函数名称" prop="name" width="150" align="center"/>
		   		<el-table-column label="函数描述" prop="desc" min-width="100" align="center"/>
		   		<el-table-column label="产品名称" prop="plant_name" width="150"align="center"/>
		   		<el-table-column label="模块名称" prop="module_name" width="150"  align="center"/>
		   		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		   		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		   		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		   		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		   		<el-table-column align="center" :width='calcMinWidth' label="操作">
		   			<template #default="scope">
		   			  <el-tooltip content="查看函数">
		   			  	<el-button v-if="permission.has_read_permission" :icon="View"  style="width: 36px; height: 24px;" @click="viewPython(scope.row)"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="编辑函数">
		   			  	<el-button v-if="permission.has_read_permission" :icon="EditPen"  style="width: 36px; height: 24px;" @click="editPython(scope.row)"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="删除函数">
		   			  	<el-button v-if="permission.has_read_permission" :icon="Delete"  style="width: 36px; height: 24px;" @click="deletePython(scope.row.id)"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="选择函数">
		   				  <el-button v-if="isCanChoose === true" size="small" type='primary' @click="choosePythonFunc(scope.row)">选择</el-button>
		   			  </el-tooltip> 
		   			</template>
		   		</el-table-column>
		   </el-table>
		   <div style="margin: 10px; float: right; padding-top: 10px;">
		   	<el-pagination
		   	  v-model:current-page="page_size_params.page"
		   	  v-model:page-size="page_size_params.size"
		   	  :page-sizes="[10, 20, 30, 50]"
		   	  :small="small"
		   	  :disabled="disabled"
		   	  :background="background"
		   	  :hide-on-single-page="false"
		   	  layout="total, sizes, prev, pager, next, jumper"
		   	  :total="page_list.count"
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
import BodyEdit from './BodyEdit.vue'

export default{
	components:{
		BodyEdit
	},
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
	},
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		choosePythonFuncVisible: {
				get(){
					return this.choosePythonFuncVisible
				},
				set(value){
					this.$emit('update:choosePythonFuncVisible', value)
				}
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 55);
		}
	},
	emits: ['update:choosePythonFuncVisible', 'setPythonFuncData'],
	data() {
		return {
			user_list: [],
			bind_case_data: [],
			title: '',
			funView: false,
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
				checkStrictly: true,
			},
			permission: {},
			pythonSearch:{
				name: '',
				project: '',
				plant_module: [],
				create_by: '',
				update_by: '',
			},
			pythonSearchTmp: {},
			page_size_params: {
				page: 1,
				size: 10,

			},
			count: 1,
			title: 'python函数',
			isAdd: true,
			editDrawerVisible: false,
			page_list: [],
			plant_module_list: [],
			ViewVisible: false,
			PythonSaveTmp: {},
			PythonSave:{
				project: '',
				name: '',//函数名称
				desc: '',//函数说明
				package: 'import random',//python导入模块
				module: '',
				script: 'def functionName(max_value: int):\n    pass'
			},
			pythonRules: {
				name: [{
					required: true,
					message: '请输入函数名称',
					trigger: 'blur',
				}],
				desc: [{
					required: true,
					message: '请输入函数描述',
					trigger: 'blur',
				}],
				module: [{
					required: true,
					message: '请选择所属模块',
					trigger: 'change',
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
		change(value){
			console.log(value, 'value')
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		choosePythonFunc(data){
			this.$emit('update:choosePythonFuncVisible', false)
			this.$emit('setPythonFuncData', data)
		},
		handleCurrentChange(){
			this.getPythons()
		},
		handleSizeChange(){
			this.getPythons()
		},
		search(){
			this.getPythons()
		},
		reset(){
			this.pythonSearch = {...this.pythonSearchTmp}
		},
		editPython(row_data){
			this.isAdd = false
			this.title= '编辑函数'
			this.funcView = false
			this.getPython(row_data.id)
			this.editDrawerVisible = true
		},
		viewPython(row_data){
			this.isAdd = false
			this.title= '查看函数'
			this.funcView = true
			this.getPython(row_data.id)
			this.editDrawerVisible = true
		},
		addPython(){
			this.title= '新增函数' 
			this.funcView = false
			this.PythonSave = {...this.PythonSaveTmp}
			this.editDrawerVisible = true
			this.isAdd = true
		},
		save(){
			if (this.isAdd){
				this.createPython()
			}else{
				this.updatePython()
			}
		},
		async createPython(){
			if(this.PythonSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['pythonRef'].validate(async (valid, fields)=>{
				if(valid){
					this.PythonSave.project = this.projectInfo.id
					const response = await this.$api.createPython(this.PythonSave)
					if(response.status === 201){
						this.editDrawerVisible = false
						this.getPythons()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async updatePython(){
			if(this.PythonSave.module < 0){
				ElMessage({message: "所属模块不能选择根节点", type: 'error'})
				return 
			}
			this.$refs['pythonRef'].validate(async (valid, fields)=>{
				if(valid){
					this.PythonSave.project = this.projectInfo.id
					const response = await this.$api.updatePython(this.PythonSave.id, this.PythonSave)
					if(response.status === 200){
						this.editDrawerVisible = false
						this.getPythons()
						ElMessage({message: "保存成功", type: 'success'})
					}
				}
			})
		},
		async deletePython(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deletePython(id)
				  if (response.status === 204){
					  this.getPythons()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getPython(id){
			const response = await this.$api.getPython(id)
			if (response.status === 200){
				this.PythonSave = {...response.data.result}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getPythons(){
			this.pythonSearch.project = this.projectInfo.id
			this.PythonSave.project = this.projectInfo.id
			this.pythonSearch.module = this.pythonSearch.plant_module.join(',')
			const response = await this.$api.getPythons(Object.assign(this.pythonSearch, this.page_size_params))
			if (response.status === 200){
				this.page_list = {...response.data}
			}
		},
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.PythonSaveTmp = JSON.parse(JSON.stringify(this.PythonSave))
		this.pythonSearchTmp = {...this.pythonSearch}
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getPythons()
	}
}
</script>

<style scoped>
	.python{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.python .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.python .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.python .table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-right: 20px;
		margin-left: 20px;
	}
	/* .searchForm .el-input{
		width: 250px;
	} */
	/* .searchForm .el-cascader{
		width: 250px;
	}
	.searchForm .el-select{
		width: 250px;
	} */
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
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
