<template>
	<div style="background-color: white;">
		<el-card>
			<el-tabs
			  @tab-change='tabChange'
			  v-model="activeName"
			  type="border-card">
			  <el-tab-pane label="接口自动化" name="1" lazy>
				  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="WEB自动化" name="2" lazy>
				  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="APP自动化" name="3" lazy>
				  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="造数平台" name="4" lazy>
			  	  <CaseChilrd :case_type='activeName'></CaseChilrd>
			  </el-tab-pane>
			  <el-tab-pane label="性能测试" name="5" lazy>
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
			activeName: 1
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
		this.activeName = localStorage.getItem('activeName') || 1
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

