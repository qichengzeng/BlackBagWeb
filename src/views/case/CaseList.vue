<template>
	<div style="background-color: white;">
		<el-card>
			<el-tabs
			  @tab-change='tabChange'
			  v-model="activeName"
			  type="border-card">
			  <el-tab-pane label="接口自动化" name="API" lazy>
				  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="WEB自动化" name="WEB_UI" lazy>
				  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="APP自动化" name="APP_UI" lazy>
				  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="造数平台" name="MOCK_DATA" lazy>
			  	  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="性能测试" name="PERFORMANCE" lazy>
				 <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			</el-tabs>
		</el-card>
	</div>
</template>

<script>
import CaseChilrd from '../../components/CaseChilrd.vue'
import FactoryList from '../../components/FactoryList.vue'
import PerformanceCaseList from '../../components/PerformanceCaseList.vue'

export default{
	data() {
		return {
			activeName: 'API'
		}
	},
	components: {
		CaseChilrd,
		FactoryList,
		PerformanceCaseList
	},
	methods:{
		tabChange(value){
			localStorage.setItem('activeName', value)
		}
	},
	created() {
		this.activeName = localStorage.getItem('activeName') || 'API'
	}
}
</script>

<style scoped>
	
	::v-deep .el-tabs--border-card> .el-tabs__header{
		background-color: white;
	}
	::v-deep .el-card__body{
			padding: 0px;
	}
	
</style>

