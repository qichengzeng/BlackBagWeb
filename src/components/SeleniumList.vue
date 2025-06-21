<template>
	<div class="element">
	  <el-form :inline="true" :model="elementSearch" label-width="100px" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="关键字名称">
			<el-input v-model="seleniumSearch.name" placeholder="请输入关键字名称" style="width: 300px"/>
		</el-form-item>
		<el-form-item>
			<el-button type="primary" @click="reset">重置</el-button>
			<el-button type="primary" @click="search">搜索</el-button>
		</el-form-item>
	  </el-form>
	  <el-table :data="selenium_results.results" class='table' size='small' :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
		<el-table-column label="序号" width="70" type="index" align='left'/>
		<el-table-column label="关键字名称" prop="name" width="200" align='left'/>
		<el-table-column label="关键字描述" prop="desc" width="400" align='left'>
			<template #default='scope'>
				<el-text>{{ scope.row.desc[0] }}</el-text>
			</template>
		</el-table-column>
		<el-table-column label="关键字入参" prop="desc" min-width="400" align='left'>
			<template #default='scope'>
				<el-row v-for="obj in scope.row.desc.slice(1, -1)">
					<el-text >{{ obj }}</el-text>
				</el-row>
			</template>
		</el-table-column>
		<el-table-column label="关键字返回值" prop="desc" min-width="300" align='left'>
			<template #default='scope'>
				<el-text>{{ scope.row.desc[scope.row.desc.length - 1] }}</el-text>
			</template>
		</el-table-column>
		<el-table-column align="center" width="100">
			<template #default="scope">
			  <el-button v-if="isCanChoose === true" size="small" type='primary' @click="chooseSelenium(scope.row)">选择</el-button>
			</template>
		</el-table-column>
	  </el-table>
	  <div style="margin: 10px">
	  	<el-pagination
	  	  v-model:current-page="page_size_params.page"
	  	  v-model:page-size="page_size_params.size"
	  	  :page-sizes="[10, 20, 30, 50]"
	  	  :hide-on-single-page="false"
	  	  layout="total, sizes, prev, pager, next, jumper"
	  	  :total="selenium_results.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
	  </div>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseSeleniumVisible: {
			get(){
				return this.chooseSeleniumVisible
			},
			set(value){
				this.$emit('update:chooseSeleniumVisible', value)
			}
		},
	},
	emits: ['update:chooseSeleniumVisible', 'setSeleniumData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			selenium_results: [],
			permission: {},
			seleniumSearch:{
				name: '',
				find_equal: false
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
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
		chooseSelenium(seleniumData){
			this.$emit('update:chooseSeleniumVisible', false)
			this.$emit('setSeleniumData', seleniumData)
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleCurrentChange(){
			this.getSeleniumKey()
		},
		handleSizeChange(){
			this.getSeleniumKey()
		},
		reset(){
			this.seleniumSearch.name = ''
		},
		search(){
			this.getSeleniumKey()
		},
		async getSeleniumKey(){
			const response = await this.$api.getSeleniumKey(Object.assign(this.seleniumSearch, this.page_size_params))
			if (response.status === 200){
				this.selenium_results = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getSeleniumKey()
		
	}
}
</script>

<style scoped>
	.element{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.element .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.element .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.element .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
	}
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
	
</style>
