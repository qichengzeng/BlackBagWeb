<template>
	<div class="report">
	  <el-form  :model="reportSearch"  class='searchForm'>
		  <el-row :gutter='20'>
			  <el-col :span='6'>
				  <el-form-item label="报告名称">
				  	<el-input v-model="reportSearch.name" placeholder="请输入报告名称" clearable/>
				  </el-form-item>
			  </el-col>
			  <el-col :span='6'>
			  		<el-form-item label="执行套件">
			  			<el-select v-model="reportSearch.suite" placeholder="请选择执行环境" clearable filterable>
			  				<el-option v-for="suite_obj in suite_list.results" :label='suite_obj.name' :value="suite_obj.id" />
			  			</el-select>
			  		</el-form-item>		  
			  </el-col>
			  <el-col :span='6'>
			  		<el-form-item label="执行环境">
			  			<el-select v-model="reportSearch.env" placeholder="请选择执行环境" clearable filterable>
			  				<el-option v-for="env_obj in env_list.results" :label='env_obj.name' :value="env_obj.id" />
			  			</el-select>
			  		</el-form-item>		  
			  </el-col>
			  <el-col :span='6'>
			  		<el-form-item label="执行人">
			  			<el-select v-model="reportSearch.create_by" placeholder="请选择执行人" clearable filterable>
			  				<el-option v-for="user_obj in user_list" :label='user_obj.username' :value="user_obj.id" />
			  			</el-select>
			  		</el-form-item>		  
			  </el-col>
		  </el-row>
		  <el-row>
			  <div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					<el-button  @click="reset">重置</el-button>
					<el-button type="primary" @click="search">查询</el-button>
			  </div>
		  </el-row>
	  </el-form>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <el-table :max-height='550' :data="report_list.results" class='table' :show-overflow-tooltip='true'  :header-row-style="headerRowStyle">
		   		<el-table-column label="序号" width="60" type="index" align="center"/>
		   		<el-table-column label="报告名称" prop="name" min-width="100" align="center">
		   			<!-- <template #default="scope">
		   				<el-link :href="`/#/report/listView?id=${scope.row.id}`" type='primary'>{{ scope.row.name }}</el-link>
		   			</template> -->
		   		</el-table-column>
		   		<el-table-column label="所属套件" prop="suite_name" width="100" align="center"/>
		   		<el-table-column label="执行环境" prop="env_name" width="100" align="center"/>
		   		<el-table-column label="用例总数" prop="all_case_number" width="80" align="center"/>
		   		<el-table-column label="成功数" prop="success_case_number" width="80" align="center"/>
		   		<el-table-column label="成功率" prop="success_percent" width="80" align="center">
		   			<template #default="scope">
		   				<el-text type='primary'>{{ scope.row.success_percent }}%</el-text>
		   			</template>
		   		</el-table-column>
		   		<el-table-column label="失败数" prop="fail_case_number" width="80" align="center"/>
		   		<el-table-column label="失败率" prop="success_percent" width="80" align="center">
		   			<template #default="scope">
		   				<el-text type='danger'>{{ scope.row.fail_percent }}%</el-text>
		   			</template>
		   		</el-table-column>
		   		<el-table-column label="错误数" prop="error_case_number" width="80" align="center"/>
		   		<el-table-column label="错误率" prop="success_percent" width="80" align="center">
		   			<template #default="scope">
		   				<el-text type='danger'>{{ scope.row.error_percent }}%</el-text>
		   			</template>
		   		</el-table-column>
		   		<el-table-column label="执行人" prop="create_by_name"  width="100" align="center"/>
		   		<el-table-column label="用例开始时间" prop="create_time" sortable width="160" align="center"/>
		   		<el-table-column label="用例结束时间" prop="update_time" sortable width="160" align="center"/>
		   		<el-table-column label="执行进度"  width="100" prop="status" align="center">
		   			<template #default="scope">
		   				  <el-tag v-if='(scope.row.success_case_number + scope.row.fail_case_number + scope.row.error_case_number)/scope.row.all_case_number === 1' effect="dark">已完成</el-tag>
		   			      <el-progress v-else :percentage="((scope.row.success_case_number + scope.row.fail_case_number + scope.row.error_case_number)/scope.row.all_case_number * 100).toFixed(2)"  :stroke-width="10" striped striped-flow/>
		   			</template>
		   		</el-table-column>
		   		<el-table-column align="center" :width='calcMinWidth' label="操作" fixed="right">
		   			<template #default="scope">
		   			  <el-tooltip content="查看功能报告">
		   			  	 <el-button v-if="permission.has_read_permission" :icon="View" style="width: 36px; height: 24px;" @click="viewReportDetail(scope.row.id)"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="删除功能报告">
		   			  	<el-button v-if="permission.has_delete_permission" @click="deleteReport(scope.row.id)" style="width: 36px; height: 24px;":icon="Delete"></el-button>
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
		   	  :total="report_list.count"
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
import SuiteCondition from '../../components/SuiteCondition.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo', 'env_id']),
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  // if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 75);
		}
	},
	components: {
		SuiteCondition
		
	},
	data() {
		return {
			permission: {},
			env_list: [],
			user_list: [],
			suite_list: [],
			reportSearch:{
				name: '',
				create_by: '',
				env: '',
				suite: '',
				project: '',
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			isAdd: true,
			editDialogVisible: false,
			report_list: [],
			plant_module_list: [],
			module_list: [],
			ViewVisible: false,
			runSuiteForm: {
				env_id: '',
				suite_id: '',
			},
			SuiteSave:{
				project: '',
				name: '',
				conditions: [],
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
			this.getReports()
		},
		viewReportDetail(id){
			this.$router.push({name: 'reportViewDetail', query: {id: id}})
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getReports()
		},
		search(){
			this.getReports()
		},
		reset(){
			for(let key in this.reportSearch){
				this.reportSearch[key] = ''
			}
		},
		async deleteReport(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteReport(id)
				  if (response.status === 204){
					 this.getReports()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async createSuite(){
			this.SuiteSave.project = this.projectInfo.id
			const response = await this.$api.createSuite(this.SuiteSave)
			if(response.status === 201){
				this.editDialogVisible = false
				this.getSuites()
			}
		},
		async updateSuite(){
			this.SuiteSave.project = this.projectInfo.id
			const response = await this.$api.updateSuite(this.SuiteSave.id, this.SuiteSave)
			if(response.status === 200){
				this.editDialogVisible = false
				this.getSuites()
			}
		},
		async deleteSuite(id){
			const response = await this.$api.deleteSuite(id)
			if (response.status === 204){
				this.getSuites()
			}
		},
		async getSuite(id){
			const response = await this.$api.getSuite(id)
			if (response.status === 200){
				this.SuiteSave = {...response.data.result}
			}
		},
		async getReports(){
			this.reportSearch.project = this.projectInfo.id
			const response = await this.$api.getReports(Object.assign(this.reportSearch, this.page_size_params))
			if (response.status === 200){
				this.report_list = {...response.data}
			}
		},
		async getEnvs(params){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		async getSuites(params){
			const response = await this.$api.getSuites({project: this.projectInfo.id})
			if (response.status === 200){
				this.suite_list = {...response.data}
			}
		}
	},
	created() {
		this.user_list =  JSON.parse(localStorage.getItem('user_list'))
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getReports()
		this.getEnvs()
		this.getSuites()
		
	}
}
</script>

<style scoped>
	.report{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.report .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.report .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.report .table{
		background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-top: 50px;
		margin-right: 50px;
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
